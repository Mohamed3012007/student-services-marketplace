
const ADMIN_UID = "gRTUWsE3e4gD3O1M7g0gEZvcIQW2";

async function renderNavbar(activePage) {

  // منع تكرار شريط التنقل
  const existingHeader = document.querySelector(".site-header");

  if (existingHeader) {
    existingHeader.remove();
  }

  let user = null;
  let admin = false;
  let adminUnread = 0;

  try {

    // استيراد Firebase
    const { auth, db } = await import("./firebase-config.js");

    const {
      onAuthStateChanged
    } = await import(
      "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js"
    );

    const {
      collection,
      query,
      where,
      getDocs
    } = await import(
      "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js"
    );

    // انتظار معرفة حالة تسجيل الدخول
    user = await new Promise(resolve => {

      let unsubscribe = () => {};

      unsubscribe = onAuthStateChanged(auth, currentUser => {

        unsubscribe();

        resolve(currentUser);

      });

    });

    // تحديد صلاحية الأدمن باستخدام UID
    admin = !!user && user.uid === ADMIN_UID;

    // حساب الرسائل غير المقروءة للأدمن فقط
    if (admin) {

      try {

        const unreadQuery = query(
          collection(db, "adminMessages"),
          where("read", "==", false)
        );

        const unreadSnapshot = await getDocs(unreadQuery);

        adminUnread = unreadSnapshot.size;

      } catch (error) {

        console.error("Unread messages error:", error);

      }

    }

  } catch (error) {

    console.error("Navbar Firebase error:", error);

  }

  // تحديد الصفحة الحالية
  const currentPage =
    activePage ||
    location.pathname.split("/").pop().replace(".html", "") ||
    "index";

  // روابط الموقع
  const links = [

    {
      href: "index.html",
      label: "الرئيسية",
      id: "index"
    },

    {
      href: "services.html",
      label: "الخدمات",
      id: "services"
    },

    {
      href: "categories.html",
      label: "الفئات",
      id: "categories"
    },

    ...(admin ? [{
      href: "add-service.html",
      label: "+ أضف خدمة",
      id: "add-service"
    }] : []),

    {
      href: "request-service.html",
      label: "طلب خدمة",
      id: "request-service"
    },

    {
      href: "about_us.html",
      label: "عن المنصة",
      id: "about_us"
    },

    {
      href: "contact_us.html",
      label: "تواصل معنا",
      id: "contact_us"
    }

  ];

  // إنشاء شريط التنقل
  const header = document.createElement("header");

  header.className = "site-header";
  header.dir = "rtl";

  const container = document.createElement("div");

  container.className = "container nav-wrap";

  // اسم المنصة
  const brand = document.createElement("a");

  brand.href = "index.html";
  brand.className = "brand";
  brand.textContent = "منصة الخدمات الطلابية";

  container.appendChild(brand);

  // قائمة الروابط
  const nav = document.createElement("nav");

  nav.className = "nav-links";

  links.forEach(link => {

    const anchor = document.createElement("a");

    anchor.href = link.href;
    anchor.className = "nav-btn";

    if (currentPage === link.id) {
      anchor.classList.add("active");
    }

    anchor.textContent = link.label;

    nav.appendChild(anchor);

  });

  // رابط الحساب الشخصي أو تسجيل الدخول
  const accountLink = document.createElement("a");

  accountLink.className = "nav-btn";

  if (user) {

    accountLink.href = "profile.html";

    accountLink.textContent =
      admin ? "حسابي [أدمن]" : "حسابي [مستخدم]";

    if (adminUnread > 0) {

      accountLink.textContent += ` (${adminUnread})`;

    }

    if (currentPage === "profile") {
      accountLink.classList.add("active");
    }

  } else {

    accountLink.href = "auth.html";
    accountLink.textContent = "تسجيل الدخول";

    if (currentPage === "auth") {
      accountLink.classList.add("active");
    }

  }

  nav.appendChild(accountLink);

  container.appendChild(nav);

  header.appendChild(container);

  document.body.insertAdjacentElement("afterbegin", header);

}

// إتاحة الدالة لكل صفحات الموقع
window.renderNavbar = renderNavbar;
