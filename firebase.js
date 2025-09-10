import { 
    collection, 
    addDoc, 
    onSnapshot, 
    deleteDoc, 
    doc,
    updateDoc,
    serverTimestamp,
    query,
    where,
    orderBy,
    getDoc,
    setDoc
} from "firebase/firestore";
import { Alert } from "react-native";

// Assuming firebaseConfig.js is in the same directory
import { db } from "./firebaseConfig"; 

/* ---------- Reminders ---------- */

const REMINDERS_COLLECTION = 'reminders';

export const saveReminder = async (reminder) => {
  const id = reminder.id || Date.now().toString();
  const ref = doc(db, REMINDERS_COLLECTION, id);
  await setDoc(ref, {
    ...reminder,
    completed: false,
    createdAt: new Date(),
  });
  return id;
};

export const getReminder = async (id) => {
  const ref = doc(db, REMINDERS_COLLECTION, id);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const updateReminder = async (id, data) => {
  const ref = doc(db, REMINDERS_COLLECTION, id);
  await updateDoc(ref, {
    ...data,
    updatedAt: new Date(),
  });
};

export const toggleReminder = async (id, completed) => {
  const ref = doc(db, REMINDERS_COLLECTION, id);
  await updateDoc(ref, {
    completed,
    updatedAt: new Date(),
  });
};

export const deleteReminder = async (id) => {
  const ref = doc(db, REMINDERS_COLLECTION, id);
  await deleteDoc(ref);
};

export const listenReminders = (callback) => {
  const colRef = collection(db, REMINDERS_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const reminders = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(reminders);
  });
};

/* ---------- Birthday Module ---------- */

const BIRTHDAYS_COLLECTION = 'birthdays';

/**
 * Saves a new birthday record to the Firestore database.
 * Includes robust error handling and returns the saved object.
 * @param {object} birthday - The birthday object to save.
 * @returns {object|null} The saved birthday object with its new ID, or null on failure.
 */
export const saveBirthday = async (birthday) => {
  try {
    const docRef = await addDoc(collection(db, BIRTHDAYS_COLLECTION), birthday);
    console.log("Birthday saved with ID: ", docRef.id);
    return { id: docRef.id, ...birthday };
  } catch (error) {
    console.error("Save Birthday Error:", error);
    Alert.alert("Database Error", "Could not save the birthday.");
    return null;
  }
};

/**
 * Sets up a real-time listener to get all birthdays from Firestore.
 * @param {function} callback - The function to call with the updated list of birthdays.
 * @returns {function} An unsubscribe function to stop listening for updates.
 */
export const getBirthdays = (callback) => {
  const colRef = collection(db, BIRTHDAYS_COLLECTION);
  const unsubscribe = onSnapshot(colRef, (snapshot) => {
    const birthdays = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(birthdays);
  });
  return unsubscribe;
};

/**
 * Deletes a birthday record from Firestore by its ID.
 * @param {string} id - The unique ID of the birthday document to delete.
 */
export const deleteBirthday = async (id) => {
    try {
        const birthdayDocRef = doc(db, BIRTHDAYS_COLLECTION, id);
        await deleteDoc(birthdayDocRef);
        console.log("Successfully deleted birthday with ID:", id);
    } catch (error) {
        console.error("Error deleting birthday document:", error);
        Alert.alert("Database Error", "Could not delete the birthday from the database.");
    }
};


/* ---------- Personal Journals ---------- */

const PERSONAL_JOURNALS_COLLECTION = 'personalJournals';

export const addPersonalJournal = async (entry) => {
  const ref = collection(db, PERSONAL_JOURNALS_COLLECTION);
  const docRef = await addDoc(ref, { ...entry, createdAt: serverTimestamp() });
  return docRef.id;
};

export const updatePersonalJournal = async (id, data) => {
  await updateDoc(doc(db, PERSONAL_JOURNALS_COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deletePersonalJournal = async (id) => {
  await deleteDoc(doc(db, PERSONAL_JOURNALS_COLLECTION, id));
};

export const listenPersonalJournals = (userId, cb) => {
  const q = query(
    collection(db, PERSONAL_JOURNALS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
};

/* ---------- Guided Journal (QnA) ---------- */

const GUIDED_JOURNALS_COLLECTION = 'guidedJournals';

export const addGuidedAnswer = async (answerObj) => {
  const ref = collection(db, GUIDED_JOURNALS_COLLECTION);
  const docRef = await addDoc(ref, { ...answerObj, createdAt: serverTimestamp() });
  return docRef.id;
};

export const updateGuidedAnswer = async (id, data) => {
  await updateDoc(doc(db, GUIDED_JOURNALS_COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteGuidedAnswer = async (id) => {
  await deleteDoc(doc(db, GUIDED_JOURNALS_COLLECTION, id));
};

export const listenGuidedAnswers = (userId, cb) => {
  const q = query(
    collection(db, GUIDED_JOURNALS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
};

