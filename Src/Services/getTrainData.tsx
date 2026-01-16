export async function getTrainsBetweenStations(fromCode: string, toCode: string) {
  const db = await SQLite.openDatabase({ 
    name: 'trainmate.db', 
    location: 'default', 
    createFromLocation: 1 
  });

  // DEBUG: Show ALL tables and columns
  const [tables] = await db.executeSql("SELECT name FROM sqlite_master WHERE type='table'");
  console.log("📋 TABLES:", tables.rows.raw());

  const [columns] = await db.executeSql(`
    SELECT sql FROM sqlite_master 
    WHERE type='table' AND name='timetable'
  `);
  console.log("🗄️ TIMETABLE SCHEMA:", columns.rows.raw());

  const [count] = await db.executeSql("SELECT COUNT(*) as total FROM timetable");
  console.log("📊 TIMETABLE ROWS:", count.rows.item(0));

  console.log("🔍 FROM/TO:", fromCode, toCode);
  
  // Close DB
  await db.close();
  return [];
}
