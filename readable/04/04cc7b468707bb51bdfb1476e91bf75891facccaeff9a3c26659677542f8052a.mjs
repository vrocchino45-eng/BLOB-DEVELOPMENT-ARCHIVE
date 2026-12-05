import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const publishedSpec = new URL('../../w15-mf02/B02/ACCOUNTING-TEST-SPEC.json', import.meta.url);
const specBytes = readFileSync(publishedSpec);
export const specSHA256 = createHash('sha256').update(specBytes).digest('hex');
assert.equal(specSHA256, 'bc4f40c0fe93d836e7fc825c5641dd6cfa167e00d0bea380073ad84b753862f1');
export const specification = deepFreeze(JSON.parse(specBytes));
const { steps, initialPerCampaign, scope } = specification;
const input = initialPerCampaign.feed;
const vectorSum = vectors => vectors.reduce(([solids, binder], [s, b]) => [solids + s, binder + b], [0, 0]);
const quantity = ([s, b]) => s + b;
const validVector = v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isSafeInteger(n) && n >= 0);
const reject = reason => ({ outcome: 'rejected', reason });
const keyFor = ({ campaign, sequenceLabel, id, generation }) => JSON.stringify([campaign, sequenceLabel, id, generation]);
const stableIntent = command => {
  const { operation, sourceRole, receiverRole, id, generation, declaredVector, split } = command;
  return { operation, sourceRole, receiverRole, id, generation, declaredVector, split };
};
const gate = Object.freeze({
  'admit': ['R', 'I'], 'refine': ['R'], 'dispatch': ['R'], 'bypass': ['I'],
  'deliver-R': ['R'], 'deliver-I': ['I'], 'recover': ['R'], 'cancel-admitted': ['R'],
});

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

function operationShape(operation) {
  const step = Object.hasOwn(steps, operation) ? steps[operation] : null;
  if (!step) return null;
  if (step.move) {
    const [id, sourceRole, receiver] = step.move;
    return { id, sourceRole, recipients: [receiver], step };
  }
  const sourceRole = operation === 'refine' ? 'nursery-inlet' : 'residue-trap';
  return { id: step.retire, sourceRole, recipients: step.create.map(child => child.owner), step };
}

export class OfflineAccounting {
  #state;
  #campaign;
  #capacity;
  #mounts;
  #issued = new WeakMap();
  #prepared = new WeakMap();

  constructor(campaign, { permits = initialPerCampaign.permitAvailable, capacities = {} } = {}) {
    assert.ok(scope.campaigns.includes(campaign));
    assert.ok(Number.isSafeInteger(permits) && permits >= 0);
    assert.ok(Object.keys(capacities).every(role => scope.inventoryUniverse.includes(role)));
    this.#campaign = campaign;
    this.#capacity = Object.freeze({ ...initialPerCampaign.capacityByEndpoint, ...capacities });
    assert.ok(Object.values(this.#capacity).every(n => Number.isSafeInteger(n) && n >= 0));
    this.#mounts = Object.fromEntries(scope.inventoryUniverse.map(role => [role, 1]));
    this.#state = {
      records: { [input.id]: { ...structuredClone(input), retired: false } },
      permits: { initial: permits, available: permits, spent: initialPerCampaign.permitSpent },
      receipts: [],
    };
    this.#validate(this.#state);
  }

  snapshot() {
    const copy = structuredClone(this.#state);
    const live = Object.values(copy.records).filter(record => !record.retired);
    const totals = vectorSum(live.map(record => record.vector));
    return {
      ...copy,
      inventory: Object.fromEntries(scope.inventoryUniverse.map(role => [role,
        live.filter(record => record.owner === role).map(record => record.id)])),
      capacity: this.#capacity,
      residual: {
        constituents: totals.map((value, i) => value - input.vector[i]),
        permits: copy.permits.available + copy.permits.spent - copy.permits.initial,
      },
    };
  }

  command(operation, sequenceLabel = operation, alterations = {}) {
    const { id, sourceRole, recipients, step } = operationShape(operation);
    const record = this.#state.records[id];
    return structuredClone({
      campaign: this.#campaign,
      operation,
      sequenceLabel,
      id,
      generation: record?.generation,
      sourceRole,
      receiverRole: recipients,
      declaredVector: record?.vector,
      split: step.create,
      ...alterations,
    });
  }

  attestSource(role, id, witness = {}) {
    return this.#issue('source', role, id, witness);
  }

  attestRecipient(role, id, witness = {}) {
    return this.#issue('recipient', role, id, witness);
  }

  remount(role) {
    assert.ok(Object.hasOwn(this.#mounts, role));
    this.#mounts[role] += 1;
  }

  #issue(authority, role, id, witness) {
    assert.ok(Object.hasOwn(this.#mounts, role));
    const record = this.#state.records[id];
    const stamp = deepFreeze(structuredClone({
      host: scope.oneHost, role, cell: 'fixture-cell:' + role, mountEpoch: this.#mounts[role],
      id, generation: record?.generation, owner: record?.owner, version: record?.version, accepted: true,
      ...witness,
    }));
    this.#issued.set(stamp, { authority, role });
    return stamp;
  }

  #witnessError(stamp, authority, role, command, current) {
    const issuer = this.#issued.get(stamp);
    if (issuer?.authority !== authority || issuer.role !== role || stamp.role !== role) return authority + '-authority';
    if (stamp.host !== scope.oneHost || stamp.cell !== 'fixture-cell:' + role ||
        stamp.mountEpoch !== this.#mounts[role]) return authority + '-scope';
    if (stamp.id !== command.id || stamp.generation !== current.generation ||
        stamp.owner !== current.owner || stamp.version !== current.version) return authority + '-version';
    return stamp.accepted === true ? null : authority + '-refusal';
  }

  prepare(command, source, recipients) {
    const intent = structuredClone(command);
    const acknowledgment = [...recipients];
    const trial = this.#plan(intent, source, acknowledgment);
    if (trial.outcome !== 'eligible') return trial;
    const token = Object.freeze({});
    this.#prepared.set(token, { intent, source, acknowledgment });
    return { outcome: 'prepared', token };
  }

  settle(token) {
    const pending = this.#prepared.get(token);
    if (!pending) return reject('unknown-or-retired-prepare');
    this.#prepared.delete(token);
    const trial = this.#plan(pending.intent, pending.source, pending.acknowledgment);
    if (trial.outcome !== 'eligible') return trial;
    this.#state = trial.state;
    return { outcome: 'committed', receipt: structuredClone(trial.receipt) };
  }

  interrupt(token) {
    if (!this.#prepared.delete(token)) return reject('unknown-or-retired-prepare');
    return reject('interrupted-before-commit');
  }

  #plan(command, source, recipients) {
    if (command.campaign !== this.#campaign || typeof command.sequenceLabel !== 'string' || !command.sequenceLabel) {
      return reject('invalid-operation-key');
    }
    const shape = operationShape(command.operation);
    const existing = Object.hasOwn(this.#state.records, command.id) ? this.#state.records[command.id] : null;
    if (!shape || !existing) return reject('unknown-operation-or-subject');
    if (command.generation !== existing.generation) return reject('subject-generation');
    const sourceError = this.#witnessError(source, 'source', shape.sourceRole, command, existing);
    if (sourceError) return reject(sourceError);
    if (recipients.length !== shape.recipients.length) return reject('recipient-count');
    for (const [i, role] of shape.recipients.entries()) {
      const error = this.#witnessError(recipients[i], 'recipient', role, command, existing);
      if (error) return reject(error);
    }

    const key = keyFor(command);
    const intent = stableIntent(command);
    const accepted = this.#state.receipts.find(receipt => receipt.key === key);
    if (accepted) {
      return isDeepStrictEqual(accepted.intent, intent)
        ? { outcome: 'replayed', receipt: structuredClone(accepted) }
        : reject('logical-key-collision');
    }
    if (existing.retired) return reject('retired-parent');
    if (!gate[command.operation].includes(this.#campaign)) return reject('exclusive-campaign');
    if (existing.id !== shape.id || existing.owner !== shape.sourceRole) return reject('current-custodian');
    if (command.sourceRole !== shape.sourceRole || !isDeepStrictEqual(command.receiverRole, shape.recipients)) {
      return reject('incorrect-endpoint');
    }
    if (!validVector(command.declaredVector) || !isDeepStrictEqual(command.declaredVector, existing.vector)) {
      return reject('incorrect-constituent-intent');
    }

    const { step } = shape;
    if (step.create) {
      if (!Array.isArray(command.split) || !command.split.every(child => validVector(child.vector)) ||
          !isDeepStrictEqual(vectorSum(command.split.map(child => child.vector)), existing.vector)) {
        return reject('nonconserving-split');
      }
      if (!isDeepStrictEqual(command.split, step.create)) return reject('unrecognized-split');
    } else if (command.split !== undefined) {
      return reject('unexpected-split');
    }
    if (this.#state.permits.available < step.cost) return reject('insufficient-permits');

    const next = structuredClone(this.#state);
    const candidate = next.records[existing.id];
    candidate.version += 1;
    if (step.move) {
      candidate.owner = shape.recipients[0];
    } else {
      candidate.owner = null;
      candidate.retired = true;
      for (const blueprint of step.create) {
        assert.ok(!Object.hasOwn(next.records, blueprint.id), 'immutable fixture child identity reused');
        next.records[blueprint.id] = {
          ...structuredClone(blueprint), form: blueprint.id + '-fixture-form',
          retired: false, version: 0, parentGeneration: candidate.generation,
          creationKey: key,
        };
      }
    }
    const live = Object.values(next.records).filter(record => !record.retired);
    for (const role of shape.recipients) {
      const occupied = live.filter(record => record.owner === role).reduce((sum, record) => sum + quantity(record.vector), 0);
      if (occupied > this.#capacity[role]) return reject('capacity:' + role);
    }
    next.permits.available -= step.cost;
    next.permits.spent += step.cost;
    const receipt = { key, intent, transaction: next.receipts.length + 1, permitCost: step.cost };
    next.receipts.push(receipt);
    this.#validate(next);
    return { outcome: 'eligible', receipt, state: next };
  }

  #validate(state) {
    const entries = Object.values(state.records);
    const live = entries.filter(record => !record.retired);
    assert.deepEqual(vectorSum(live.map(record => record.vector)), input.vector);
    assert.ok(entries.every(record => validVector(record.vector) && Number.isSafeInteger(record.version) && record.version >= 0));
    assert.equal(new Set(entries.map(record => JSON.stringify([record.id, record.generation]))).size, entries.length);
    assert.ok(entries.filter(record => record.retired).every(record => record.owner === null));
    assert.ok(live.every(record => scope.inventoryUniverse.includes(record.owner)));
    for (const role of scope.inventoryUniverse) {
      const amounts = live.filter(record => record.owner === role).map(record => record.vector);
      assert.ok(quantity(vectorSum(amounts)) <= this.#capacity[role]);
    }
    for (const child of entries.filter(record => record.parent)) {
      const parent = state.records[child.parent];
      assert.ok(parent.retired && parent.generation === child.parentGeneration);
      assert.ok(state.receipts.some(receipt => receipt.key === child.creationKey && receipt.intent.id === parent.id));
    }
    const { available, spent, initial } = state.permits;
    assert.equal(available + spent, initial);
    assert.ok(available >= 0 && spent >= 0);
    assert.equal(spent, state.receipts.reduce((sum, receipt) => sum + receipt.permitCost, 0));
    assert.equal(new Set(state.receipts.map(receipt => receipt.key)).size, state.receipts.length);
  }
}
