import * as migration_20261209_193507_ilk from './20261209_193507_ilk';
import * as migration_20261209_195821_yasal_metinleri_kaldir from './20261209_195821_yasal_metinleri_kaldir';
import * as migration_20261209_200954_yasal_metinleri_geri_ekle from './20261209_200954_yasal_metinleri_geri_ekle';
import * as migration_20261209_203717_sira_numarasi from './20261209_203717_sira_numarasi';

export const migrations = [
  {
    up: migration_20261209_193507_ilk.up,
    down: migration_20261209_193507_ilk.down,
    name: '20261209_193507_ilk',
  },
  {
    up: migration_20261209_195821_yasal_metinleri_kaldir.up,
    down: migration_20261209_195821_yasal_metinleri_kaldir.down,
    name: '20261209_195821_yasal_metinleri_kaldir',
  },
  {
    up: migration_20261209_200954_yasal_metinleri_geri_ekle.up,
    down: migration_20261209_200954_yasal_metinleri_geri_ekle.down,
    name: '20261209_200954_yasal_metinleri_geri_ekle',
  },
  {
    up: migration_20261209_203717_sira_numarasi.up,
    down: migration_20261209_203717_sira_numarasi.down,
    name: '20261209_203717_sira_numarasi'
  },
];
