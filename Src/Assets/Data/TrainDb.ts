import SQLite from 'react-native-sqlite-storage';
SQLite.deleteDatabase(
  { name: 'trainmate.db', location: 'default' },
  () => console.log('DB deleted'),
  (e: any) => console.log('Delete error', e)
);
