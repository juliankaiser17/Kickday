import { initDB, all } from "./server/db.js";

(async () => {
  try {
    await initDB();
    const users = all("SELECT username, email, xp, level, streak FROM users");
    const rooms = all("SELECT id, name, member_count FROM rooms");
    const proofs = all("SELECT user_id, note, created_at FROM proofs");
    
    console.log("\n👥 USERS IN DATABASE:");
    console.table(users);
    
    console.log("\n🏠 ROOMS IN DATABASE:");
    console.table(rooms);
    
    console.log("\n📸 PROOFS IN DATABASE:");
    console.table(proofs);
    
    process.exit(0);
  } catch (err) {
    console.error("Error inspecting database:", err);
    process.exit(1);
  }
})();
