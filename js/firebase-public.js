// portofolio/js/firebase-public.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import {
  getFirestore, doc, getDoc, collection, getDocs, query, orderBy
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyDZn6z6uxSLP_-zI6LYD2NvhE7u7mg6geA",
  authDomain: "my-portofolioo.firebaseapp.com",
  projectId: "my-portofolioo",
  storageBucket: "my-portofolioo.firebasestorage.app",
  messagingSenderId: "958621259532",
  appId: "1:958621259532:web:f9d04b4568a4eae5091b29"
};

const db = getFirestore(initializeApp(firebaseConfig));

export async function fetchProfile() {
  const snap = await getDoc(doc(db, 'portfolio', 'profile'));
  return snap.exists() ? snap.data() : null;
}

export async function fetchList(name) {
  const snap = await getDocs(query(collection(db, name), orderBy('order')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}