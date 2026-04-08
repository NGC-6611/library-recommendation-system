import { db } from "../firebase";
import { collection, addDoc, getDocs, query, limit } from "firebase/firestore";
import { allBooks } from "../data"; // This is the list you provided

export const seedBooks = async () => {
  const booksRef = collection(db, "books");
  
  // Check if we already have books (to avoid duplicates)
  const q = query(booksRef, limit(1));
  const querySnapshot = await getDocs(q);
  
  if (querySnapshot.empty) {
    console.log("Seeding 500 books... please wait.");
    for (const book of allBooks) {
      await addDoc(booksRef, book);
    }
    alert("Database Seeded Successfully!");
  } else {
    console.log("Database already has data.");
  }
};