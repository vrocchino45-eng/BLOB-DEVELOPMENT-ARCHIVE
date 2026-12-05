function rows(items, leftKey, rightKey) {
  if (!items?.length) return '<p class="subtle">No data loaded.</p>';

  return `<div class="stack-list">${items
    .map(
      (item) => `
        <div class="stack-row">
          <span>${item[leftKey] ?? '—'}</span>
          <strong>${
            Array.isArray(item[rightKey])
              ? item[rightKey].join(', ')
              : (item[rightKey] ?? '—')
          }</strong>
        </div>
      `
    )
    .join('')}</div>`;
}

function section(title, body) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${title}</h3>
      ${body}
    </div>
  `;
}

export function renderControlsTab(state) {
  const controlRows = state.data.controls || [];

  const keyboardRows = [
    { control: 'Move', input: 'W / A / S / D' },
    { control: 'Rise', input: 'R' },
    { control: 'Fall', input: 'F' },
    { control: 'Look / Turn', input: 'Arrow Keys' },
    { control: 'Burst', input: 'Shift' },
    { control: 'Pulse / Interact', input: 'Space' },
    { control: 'Vacuum', input: 'B' },
    { control: 'Blade', input: 'X' },
    { control: 'Shield', input: 'Y' },
    { control: 'Cycle Camera', input: 'C' },
    { control: 'Direct Camera Modes', input: '1 / 2 / 3 / 4' },
    { control: 'Cork', input: 'E + Direction' },
    { control: 'Flip', input: 'Q + Direction' },
    { control: 'Builder Toggle', input: 'Tab' },
    { control: 'Runtime Menu Toggle', input: '`' }
  ];

  const gamepadRows = [
    { control: 'Move', input: 'Left Stick' },
    { control: 'Burst', input: 'Left Stick Click (L3)' },
    { control: 'Look / Turn', input: 'Right Stick' },
    { control: 'Cycle Camera', input: 'Right Stick Click (R3)' },
    { control: 'Rise', input: 'RT' },
    { control: 'Fall', input: 'LT' },
    { control: 'Pulse / Interact', input: 'A' },
    { control: 'Vacuum', input: 'B' },
    { control: 'Blade', input: 'X' },
    { control: 'Shield', input: 'Y' },
    { control: 'Cork', input: 'RB + Direction' },
    { control: 'Flip', input: 'LB + Direction' },
    { control: 'Builder Toggle', input: 'Start' },
    { control: 'Runtime Menu Toggle', input: 'Back / Select' },
    { control: 'D-Pad Up', input: 'Menu: Orbiters' },
    { control: 'D-Pad Right', input: 'Menu: Core Abilities' },
    { control: 'D-Pad Down', input: 'Menu: Growth' },
    { control: 'D-Pad Left', input: 'Menu: Chemistry' }
  ];

  const liveRows = [
    {
      control: 'Current Camera',
      input: state.get().camera?.mode || 'World'
    },
    {
      control: 'Default Gameplay Camera',
      input: 'Third'
    },
    {
      control: 'Input Source',
      input: state.get().runtime?.inputFrame?.source || 'keyboard'
    }
  ];

  return `
    <div class="group">
      <h3>Controls</h3>
      <p class="subtle">Runtime bindings for the current sandbox flight-style control pass.</p>
    </div>

    ${section('Keyboard', rows(keyboardRows, 'control', 'input'))}

    ${section('Gamepad', rows(gamepadRows, 'control', 'input'))}

    ${section('Live Control Status', rows(liveRows, 'control', 'input'))}

    ${section(
      'Registry Controls',
      rows(
        controlRows.map((item) => ({
          name:
            item.name ||
            item.controlName ||
            item.controlProfileId ||
            'Unnamed Control',
          value:
            item.binding ||
            item.input ||
            item.controlProfileId ||
            'registry row'
        })),
        'name',
        'value'
      )
    )}
  `;
}