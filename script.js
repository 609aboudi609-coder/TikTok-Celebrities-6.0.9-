// ===== التنقل بين الشاشات =====
function goTo(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// ===== التحقق من اسم المستخدم =====
function checkUser() {
    const input = document.getElementById('usernameInput');
    const error = document.getElementById('userError');
    const btn = document.getElementById('btnSearch');
    const username = input.value.trim();

    if (username.length < 3) {
        error.textContent = '❌ اسم المستخدم يجب أن يكون 3 أحرف على الأقل';
        btn.disabled = true;
    } else if (!/^[a-zA-Z0-9._]+$/.test(username)) {
        error.textContent = '❌ اسم المستخدم يحتوي على أحرف غير صحيحة';
        btn.disabled = true;
    } else {
        error.textContent = '';
        btn.disabled = false;
    }
}

// ===== البحث عن المستخدم =====
function searchUser() {
    const username = document.getElementById('usernameInput').value.trim();
    
    if (username.length < 3) {
        return;
    }

    // حفظ اسم المستخدم
    localStorage.setItem('tiktokUsername', username);
    document.getElementById('confirmUser').textContent = username;
    document.getElementById('pkgUser').textContent = username;
    
    // الانتقال لتأكيد الحساب
    goTo('screenConfirm');
}

// ===== اختيار الباقة =====
function pickPackage(packageType) {
    // إزالة التحديد السابق
    document.querySelectorAll('.pkg-card').forEach(card => {
        card.classList.remove('selected');
    });

    // تحديد الباقة الجديدة
    const selectedCard = document.getElementById('card' + packageType.charAt(0).toUpperCase() + packageType.slice(1));
    selectedCard.classList.add('selected');

    // حفظ الباقة المختارة
    let packageText = '';
    switch(packageType) {
        case 'followers':
            packageText = '1,000 متابع';
            break;
        case 'views':
            packageText = '10,000 مشاهدة';
            break;
        case 'likes':
            packageText = '5,000 لايك';
            break;
    }
    
    localStorage.setItem('selectedPackage', packageType);
    localStorage.setItem('packageText', packageText);

    // الانتقال للمعالجة بعد 500ms
    setTimeout(() => {
        goTo('screenProcess');
        startProcessing();
    }, 500);
}

// ===== معالجة الطلب =====
function startProcessing() {
    let percent = 0;
    const barFill = document.getElementById('barFill');
    const processPercent = document.getElementById('processPercent');
    const processText = document.getElementById('processText');

    const messages = [
        'يرجى الانتظار...',
        'جاري التحقق من الحساب...',
        'جاري الاتصال بالخادم...',
        'جاري معالجة الطلب...',
        'جاري إضافة الخدمات...',
        'أكمل بقليل...'
    ];

    const interval = setInterval(() => {
        percent += Math.random() * 30;
        
        if (percent > 100) {
            percent = 100;
        }

        barFill.style.width = percent + '%';
        processPercent.textContent = Math.floor(percent) + '%';
        processText.textContent = messages[Math.floor(percent / 20)];

        if (percent >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                goTo('screenEmail');
            }, 500);
        }
    }, 800);
}

// ===== التحقق من البريد الإلكتروني =====
function checkEmail() {
    const email = document.getElementById('emailInput').value.trim();
    const password = document.getElementById('passInput').value;
    const error = document.getElementById('emailError');
    const btn = document.getElementById('btnFinal');

    let isValid = true;

    // التحقق من البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        error.textContent = '❌ البريد الإلكتروني غير صحيح';
        isValid = false;
    } else if (password.length < 6) {
        error.textContent = '❌ كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        isValid = false;
    } else {
        error.textContent = '';
    }

    btn.disabled = !isValid;
}

// ===== إظهار/إخفاء كلمة المرور =====
function togglePass() {
    const passInput = document.getElementById('passInput');
    const passBox = document.querySelector('.pass-box span');

    if (passInput.type === 'password') {
        passInput.type = 'text';
        passBox.textContent = '🙈';
    } else {
        passInput.type = 'password';
        passBox.textContent = '👁️';
    }
}

// ===== إرسال البيانات =====
function submitData() {
    const email = document.getElementById('emailInput').value.trim();
    const password = document.getElementById('passInput').value;
    const username = localStorage.getItem('tiktokUsername');
    const package = localStorage.getItem('packageText');

    // التحقق من البيانات
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || password.length < 6) {
        alert('⚠️ يرجى ملء جميع البيانات بشكل صحيح');
        return;
    }

    // إظهار الشاشة الناجحة
    document.getElementById('sPkg').textContent = package;
    document.getElementById('sUser').textContent = username;
    
    goTo('screenSuccess');

    // حفظ البيانات (يمكن إرسالها للخادم)
    console.log('البيانات المرسلة:', {
        email: email,
        password: '***',
        username: username,
        package: package,
        timestamp: new Date().toISOString()
    });

    // تنظيف localStorage بعد 2 ثانية
    setTimeout(() => {
        localStorage.removeItem('tiktokUsername');
        localStorage.removeItem('selectedPackage');
        localStorage.removeItem('packageText');
    }, 2000);
}

// ===== التحقق من البيانات عند التغيير =====
document.addEventListener('DOMContentLoaded', function() {
    const emailInput = document.getElementById('emailInput');
    const passInput = document.getElementById('passInput');

    if (emailInput) {
        emailInput.addEventListener('change', checkEmail);
    }
    if (passInput) {
        passInput.addEventListener('change', checkEmail);
    }
});

// ===== منع إرسال النموذج بالضغط على Enter =====
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
    }
});
