import { db } from './firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc,
  deleteDoc, 
  query, 
  orderBy, 
  getDocs 
} from 'firebase/firestore';
import { Assignment, AssignmentSubmission, StudentProfile, SubjectNote } from '../types';

/**
 * Real-time listener for Assignments / Tasks created by Lecturers & Admins
 */
export const subscribeAssignments = (
  onUpdate: (assignments: Assignment[]) => void,
  onError?: (err: any) => void
) => {
  try {
    const q = query(collection(db, 'assignments'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const docs: Assignment[] = [];
      snapshot.forEach((d) => {
        docs.push({ id: d.id, ...d.data() } as Assignment);
      });
      if (docs.length > 0) {
        onUpdate(docs);
      }
    }, (err) => {
      console.warn('Firestore assignment sync warning (using local fallback):', err?.message);
      if (onError) onError(err);
    });
  } catch (err) {
    console.warn('Firestore setup error (using local fallback):', err);
    return () => {};
  }
};

/**
 * Real-time listener for Student Submissions to Tasks
 */
export const subscribeSubmissions = (
  onUpdate: (submissions: AssignmentSubmission[]) => void,
  onError?: (err: any) => void
) => {
  try {
    const q = query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const docs: AssignmentSubmission[] = [];
      snapshot.forEach((d) => {
        docs.push({ id: d.id, ...d.data() } as AssignmentSubmission);
      });
      if (docs.length > 0) {
        onUpdate(docs);
      }
    }, (err) => {
      console.warn('Firestore submission sync warning:', err?.message);
      if (onError) onError(err);
    });
  } catch (err) {
    console.warn('Firestore setup error:', err);
    return () => {};
  }
};

/**
 * Save or update a Lecturer Task in Firestore
 */
export const saveAssignmentToDb = async (assignment: Assignment): Promise<boolean> => {
  try {
    const docRef = doc(db, 'assignments', assignment.id);
    await setDoc(docRef, assignment, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not save assignment to Firestore (saved locally):', err);
    return false;
  }
};

/**
 * Delete a Task from Firestore
 */
export const deleteAssignmentFromDb = async (assignmentId: string): Promise<boolean> => {
  try {
    const docRef = doc(db, 'assignments', assignmentId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.warn('Could not delete assignment from Firestore (removed locally):', err);
    return false;
  }
};

/**
 * Save a Student Submission to Firestore
 */
export const saveSubmissionToDb = async (submission: AssignmentSubmission): Promise<boolean> => {
  try {
    const docRef = doc(db, 'submissions', submission.id);
    await setDoc(docRef, submission, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not save submission to Firestore (saved locally):', err);
    return false;
  }
};

/**
 * Save / update User profile in Firestore database
 */
export const saveUserToDb = async (user: any): Promise<boolean> => {
  try {
    const uid = user.uid || user.id || user.studentId || `usr-${Date.now()}`;
    const docRef = doc(db, 'users', uid);
    await setDoc(docRef, { ...user, updatedAt: new Date().toISOString() }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not save user to Firestore:', err);
    return false;
  }
};

/**
 * Fetch a User profile from Firestore
 */
export const getUserProfile = async (uid: string): Promise<StudentProfile | null> => {
  try {
    const docRef = doc(db, 'users', uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as StudentProfile;
    }
    return null;
  } catch (err) {
    console.warn('Could not fetch user profile from Firestore:', err);
    return null;
  }
};

/**
 * Subscribe to real-time user profile updates in Firestore
 */
export const subscribeUserProfile = (
  uid: string, 
  onUpdate: (profile: StudentProfile) => void
) => {
  try {
    const docRef = doc(db, 'users', uid);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as StudentProfile);
      }
    }, (err) => {
      console.warn('User profile subscription warning:', err);
    });
  } catch (err) {
    console.warn('Firestore user profile setup error:', err);
    return () => {};
  }
};

/**
 * Real-time listener for Student & Faculty shared Subject Notes
 */
export const subscribeNotes = (
  onUpdate: (notes: SubjectNote[]) => void,
  onError?: (err: any) => void
) => {
  try {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const docs: SubjectNote[] = [];
      snapshot.forEach((d) => {
        docs.push({ id: d.id, ...d.data() } as SubjectNote);
      });
      if (docs.length > 0) {
        onUpdate(docs);
      }
    }, (err) => {
      console.warn('Firestore notes sync warning (using local fallback):', err?.message);
      if (onError) onError(err);
    });
  } catch (err) {
    console.warn('Firestore notes setup error (using local fallback):', err);
    return () => {};
  }
};

export const saveNoteToDb = async (note: SubjectNote): Promise<boolean> => {
  try {
    const docRef = doc(db, 'notes', note.id);
    await setDoc(docRef, note, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not save note to Firestore (saved locally):', err);
    return false;
  }
};

export const deleteNoteFromDb = async (noteId: string): Promise<boolean> => {
  try {
    const docRef = doc(db, 'notes', noteId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.warn('Could not delete note from Firestore (removed locally):', err);
    return false;
  }
};

/**
 * Real-time listener & saver for Portal-Wide Admin CMS Configuration
 */
export const subscribePortalConfig = (
  onUpdate: (config: any) => void
) => {
  try {
    const docRef = doc(db, 'portalConfig', 'global');
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    }, (err) => {
      console.warn('Firestore portal config sync warning (using local fallback):', err?.message);
    });
  } catch (err) {
    console.warn('Firestore portal config setup error:', err);
    return () => {};
  }
};

export const savePortalConfigToDb = async (config: any): Promise<boolean> => {
  try {
    const docRef = doc(db, 'portalConfig', 'global');
    await setDoc(docRef, { ...config, updatedAt: new Date().toISOString() }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not save portal config to Firestore (saved locally):', err);
    return false;
  }
};


