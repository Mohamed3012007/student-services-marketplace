
import { auth, db } from "./firebase-config.js";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  deleteDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// ========================================
// الإعدادات الأساسية
// ========================================

const ADMIN_UID = "gRTUWsE3e4gD3O1M7g0gEZvcIQW2";

const SERVICES_COLLECTION = "services";

// ========================================
// الخدمات الافتراضية
// ========================================

const initialServices = [
  {
    id: "seed_programming_tutoring",
    title: "دروس تقوية في البرمجة وهياكل البيانات",
    category: "دروس خصوصية",
    description: "دروس تقوية في البرمجة وهياكل البيانات للطلاب.",
    provider: "أحمد حسن",
    contactEmail: "ahmed.hassan@university.edu",
    contactPhone: "01012345678",
    rating: 4.9,
    price: 250,
    featured: true
  },
  {
    id: "seed_graphic_design",
    title: "تصميم هوية بصرية وشعار احترافي",
    category: "تصميم جرافيك",
    description: "تصميم الشعارات والهويات البصرية.",
    provider: "سارة إبراهيم",
    contactEmail: "sara.ibrahim@university.edu",
    contactPhone: "01123456789",
    rating: 4.8,
    price: 400,
    featured: true
  },
  {
    id: "seed_printing",
    title: "طباعة وتجليد أبحاث ومشاريع التخرج",
    category: "طباعة",
    description: "خدمات طباعة وتجليد الأبحاث ومشاريع التخرج.",
    provider: "كريم عادل",
    contactEmail: "karim.adel@university.edu",
    contactPhone: "01234567890",
    rating: 4.9,
    price: 120,
    featured: true
  },
  {
    id: "seed_web_development",
    title: "تطوير واجهات مواقع ويب متجاوبة",
    category: "البرمجة والتطوير",
    description: "تصميم وتطوير واجهات مواقع ويب متجاوبة.",
    provider: "يوسف طارق",
    contactEmail: "youssef.tarek@university.edu",
    contactPhone: "01512345678",
    rating: 5.0,
    price: 600,
    featured: true
  },
  {
    id: "seed_digital_marketing",
    title: "إدارة حملات إعلانية على وسائل التواصل",
    category: "التسويق الرقمي",
    description: "إدارة الحملات الإعلانية على منصات التواصل الاجتماعي.",
    provider: "نورهان علي",
    contactEmail: "nourhan.ali@university.edu",
    contactPhone: "01098765432",
    rating: 4.7,
    price: 350,
    featured: false
  },
  {
    id: "seed_translation",
    title: "ترجمة وتدقيق لغوي للأبحاث والمقالات",
    category: "الكتابة والترجمة",
    description: "ترجمة وتدقيق لغوي للأبحاث والمقالات.",
    provider: "محمود سعيد",
    contactEmail: "mahmoud.saeed@university.edu",
    contactPhone: "01187654321",
    rating: 4.8,
    price: 200,
    featured: false
  }
];

// ========================================
// التحقق من المستخدم والصلاحيات
// ========================================

export function getCurrentUser() {
  return auth.currentUser;
}

export function isAdmin() {
  return auth.currentUser?.uid === ADMIN_UID;
}

export function requireLogin() {
  const user = auth.currentUser;

  if (!user) {
    window.location.href = "auth.html";
    throw new Error("يجب تسجيل الدخول أولاً.");
  }

  return user;
}

export function requireAdmin() {
  const user = requireLogin();

  if (user.uid !== ADMIN_UID) {
    alert("ليس لديك صلاحية الوصول إلى هذه الصفحة.");
    window.location.href = "index.html";

    throw new Error("صلاحيات الأدمن مطلوبة.");
  }

  return user;
}

// ========================================
// تهيئة الخدمات الافتراضية في Firebase
// ========================================

export async function initializeDefaultServices() {
  const admin = requireAdmin();

  const results = [];

  for (const service of initialServices) {
    const serviceRef = doc(
      db,
      SERVICES_COLLECTION,
      service.id
    );

    const existingService = await getDoc(serviceRef);

    if (existingService.exists()) {
      results.push({
        id: service.id,
        status: "already-exists"
      });

      continue;
    }

    const { id, ...serviceData } = service;

    await setDoc(serviceRef, {
      ...serviceData,
      createdBy: admin.uid,
      createdAt: serverTimestamp()
    });

    results.push({
      id,
      status: "added"
    });
  }

  return results;
}

// ========================================
// جلب جميع الخدمات
// ========================================

export async function getServices() {
  requireLogin();

  const snapshot = await getDocs(
    collection(db, SERVICES_COLLECTION)
  );

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// ========================================
// جلب خدمة واحدة
// ========================================

export async function getServiceById(id) {
  requireLogin();

  if (!id) {
    return null;
  }

  const serviceRef = doc(
    db,
    SERVICES_COLLECTION,
    id
  );

  const snapshot = await getDoc(serviceRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data()
  };
}

// ========================================
// إضافة خدمة جديدة
// ========================================

export async function addNewService(serviceData) {
  const admin = requireAdmin();

  if (!serviceData || !serviceData.title) {
    throw new Error("عنوان الخدمة مطلوب.");
  }

  const docRef = await addDoc(
    collection(db, SERVICES_COLLECTION),
    {
      title: String(serviceData.title).trim(),
      category: String(serviceData.category || "").trim(),
      description: String(serviceData.description || "").trim(),
      provider: String(serviceData.provider || "").trim(),
      contactEmail: String(serviceData.contactEmail || "").trim(),
      contactPhone: String(serviceData.contactPhone || "").trim(),
      price: Number(serviceData.price) || 0,
      rating: Number(serviceData.rating) || 0,
      featured: Boolean(serviceData.featured),
      createdBy: admin.uid,
      createdAt: serverTimestamp()
    }
  );

  return docRef.id;
}

// ========================================
// حذف خدمة
// ========================================

export async function deleteServiceById(id) {
  requireAdmin();

  if (!id) {
    throw new Error("معرف الخدمة غير صحيح.");
  }

  await deleteDoc(
    doc(db, SERVICES_COLLECTION, id)
  );

  return true;
}

// ========================================
// إحصائيات المنصة
// ========================================

export async function getPlatformStats() {
  const services = await getServices();

  return {
    totalServices: services.length,
    featuredServices: services.filter(
      service => service.featured
    ).length
  };
}

// ========================================
// تسجيل الخروج
// ========================================

export async function logoutUser() {
  const { signOut } = await import(
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js"
  );

  await signOut(auth);

  window.location.href = "auth.html";
}
