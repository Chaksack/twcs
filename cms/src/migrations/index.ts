import * as migration_20261216_182640_initial from './20261216_182640_initial';

export const migrations = [
  {
    up: migration_20261216_182640_initial.up,
    down: migration_20261216_182640_initial.down,
    name: '20261216_182640_initial'
  },
];
