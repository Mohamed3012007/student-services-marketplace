
import { auth } from "./firebase-config.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// معرف حساب الأدمن
const ADMIN_UID = "gRTUWsE3e4gD3O1M7g0gEZvcIQW2";

// تحديد الصفحة الحالية
const currentPage =
  location.pathname.split("/").pop().toLowerCase() || "index.html";

// صفحة تسجيل الدخول
const isAuthPage = currentPage === "auth.html";

// التحقق من رابط الانتقال
function getSafeNext() {

  const next = new URLSearchParams(location.search).get("next");

  if (
    next &&
    /^[a-zA-Z0-9_-]+\.html(?:\?.*)?$/.test(next) &&
    !next.startsWith("auth.html")
  ) {
    return next;
  }

  return "profile.html";
}

// مراقبة حالة تسجيل الدخول
onAuthStateChanged(auth, async (firebaseUser) => {

  // لا يوجد مستخدم مسجل
  if (!firebaseUser) {

    // إزالة بيانات الجلسة القديمة فقط
    localStorage.removeItem("ssm_current_user_v2");

    // السماح بفتح صفحة تسجيل الدخول فقط
    if (!isAuthPage) {

      const nextPage =
        currentPage + location.search;

      location.replace(
        "auth.html?next=" + encodeURIComponent(nextPage)
      );

    }

    return;

  }

  try {

    // تحديث بيانات الحساب من Firebase
    await firebaseUser.reload();

    // تحديد حساب الأدمن باستخدام UID
    const isAdminAccount =
      firebaseUser.uid === ADMIN_UID;

    // المستخدم العادي يجب أن يؤكد البريد الإلكتروني
    if (
      !isAdminAccount &&
      !firebaseUser.emailVerified
    ) {

      localStorage.removeItem("ssm_current_user_v2");

      await signOut(auth);

      if (!isAuthPage) {

        location.replace("auth.html?unverified=1");

      }

      return;

    }

    // إزالة بيانات الجلسة القديمة
    localStorage.removeItem("ssm_current_user_v2");

    // إذا كان المستخدم في صفحة تسجيل الدخول
    // يتم تحويله إلى الصفحة المطلوبة
    if (isAuthPage) {

      location.replace(getSafeNext());

    }

  } catch (error) {

    console.error("Firebase session error:", error);

    await signOut(auth).catch(() => {});

    if (!isAuthPage) {

      location.replace("auth.html?error=session");

    }

  }

});
