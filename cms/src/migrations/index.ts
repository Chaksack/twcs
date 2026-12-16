import * as migration_20261216_182640_initial from './20261216_182640_initial';
import * as migration_20261216_210627_blob_storage_fields from './20261216_210627_blob_storage_fields';

export const migrations = [
  {
    up: migration_20261216_182640_initial.up,
    down: migration_20261216_182640_initial.down,
    name: '20261216_182640_initial',
  },
  {
    up: migration_20261216_210627_blob_storage_fields.up,
    down: migration_20261216_210627_blob_storage_fields.down,
    name: '20261216_210627_blob_storage_fields'
  },
];
