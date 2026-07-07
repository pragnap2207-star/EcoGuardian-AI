import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  QueryConstraint,
} from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

interface FirebaseConfig {
  projectId: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

let firebaseConfig: FirebaseConfig = {
  projectId: '',
};

try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    console.log('[FirebaseClientWrapper] Successfully loaded config. Project ID:', firebaseConfig.projectId);
  } else {
    console.warn('[FirebaseClientWrapper] Config file not found at:', configPath);
  }
} catch (error) {
  console.error('[FirebaseClientWrapper] Error reading config file:', error);
}

const app = initializeApp(firebaseConfig);
const clientDb = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
console.log('[FirebaseClientWrapper] Using database ID:', firebaseConfig.firestoreDatabaseId || '(default)');

// Wrap document snapshot for compatibility
class DocSnapshot {
  constructor(private _exists: boolean, private _data: any) {}
  get exists() {
    return this._exists;
  }
  data() {
    return this._data;
  }
}

// Wrap query snapshot for compatibility
class QuerySnapshot {
  constructor(public empty: boolean, private _docs: DocSnapshot[]) {}
  forEach(callback: (doc: DocSnapshot) => void) {
    this._docs.forEach(callback);
  }
}

// Wrap Document Reference for compatibility
class DocumentReference {
  constructor(private _collectionPath: string, private _docId: string) {}

  async get(): Promise<DocSnapshot> {
    const dRef = doc(clientDb, this._collectionPath, this._docId);
    const snap = await getDoc(dRef);
    return new DocSnapshot(snap.exists(), snap.data());
  }

  async set(data: any): Promise<void> {
    const dRef = doc(clientDb, this._collectionPath, this._docId);
    await setDoc(dRef, data);
  }

  async update(data: any): Promise<void> {
    const dRef = doc(clientDb, this._collectionPath, this._docId);
    await updateDoc(dRef, data);
  }
}

// Wrap Collection Reference for compatibility
class CollectionReference {
  private _constraints: QueryConstraint[] = [];

  constructor(private _collectionPath: string) {}

  orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): CollectionReference {
    const colRef = new CollectionReference(this._collectionPath);
    colRef._constraints = [...this._constraints, orderBy(field, direction)];
    return colRef;
  }

  limit(n: number): CollectionReference {
    const colRef = new CollectionReference(this._collectionPath);
    colRef._constraints = [...this._constraints, limit(n)];
    return colRef;
  }

  doc(id: string): DocumentReference {
    return new DocumentReference(this._collectionPath, id);
  }

  async get(): Promise<QuerySnapshot> {
    const cRef = collection(clientDb, this._collectionPath);
    const q = this._constraints.length > 0 ? query(cRef, ...this._constraints) : cRef;
    const snap = await getDocs(q);
    const docs = snap.docs.map(d => new DocSnapshot(true, d.data()));
    return new QuerySnapshot(snap.empty, docs);
  }
}

export const db = {
  collection(path: string): CollectionReference {
    return new CollectionReference(path);
  }
};

export default db;
