/**
 * Core Side Corporate Website
 * メインJavaScript機能
 */

// DOM読み込み完了後に実行
document.addEventListener('DOMContentLoaded', function() {
    // 各機能を初期化
    initNavigation();
    initSmoothScroll();
    initContactForm();
    initFAQ();
    initScrollAnimations();
    initFormDebugTools();
    
    // フォーム送信成功チェック
    checkFormSubmissionStatus();
    
    console.log('Core Side Website initialized successfully');
});

/**
 * フォーム送信成功チェック
 */
function checkFormSubmissionStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Netlifyやその他のサービスからのリダイレクト成功チェック
    if (urlParams.get('submitted') === 'true' || 
        urlParams.get('success') === 'true' || 
        window.location.hash === '#success') {
        
        showMessage('お問い合わせを送信いたしました。2営業日以内にご返信いたします。', 'success');
        
        // URLから成功パラメータを削除（履歴を汚さないため）
        const cleanUrl = window.location.protocol + "//" + 
                        window.location.host + 
                        window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
        
        // フォームをリセット
        const form = document.getElementById('contactForm');
        if (form) {
            form.reset();
            clearFormErrors();
        }
    }
}

/**
 * ナビゲーション機能
 */
function initNavigation() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        // モバイルメニューの開閉
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
        
        // メニューリンククリック時にメニューを閉じる
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
        
        // 画面外クリック時にメニューを閉じる
        document.addEventListener('click', function(event) {
            if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });
    }
    
    // スクロール時のヘッダー表示制御
    let lastScrollTop = 0;
    const header = document.querySelector('.header');
    
    if (header) {
        window.addEventListener('scroll', function() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            // 少しスクロールした時の背景色変更
            if (scrollTop > 50) {
                header.style.background = 'rgba(255, 255, 255, 0.98)';
                header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
            } else {
                header.style.background = 'rgba(255, 255, 255, 0.95)';
                header.style.boxShadow = 'none';
            }
            
            lastScrollTop = scrollTop;
        });
    }
}

/**
 * スムーススクロール機能
 */
function initSmoothScroll() {
    // ページ内アンカーリンクのスムーススクロール
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // 空のリンクや単体の#は無視
            if (href === '#' || href === '') {
                return;
            }
            
            const target = document.querySelector(href);
            
            if (target) {
                e.preventDefault();
                
                const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * お問い合わせフォーム機能
 */
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) return;
    
    // Netlify Forms使用時は、JavaScript送信処理を無効化してネイティブフォーム送信を使用
    // contactForm.addEventListener('submit', function(e) {
    //     e.preventDefault();
    //     
    //     // バリデーション
    //     if (!validateForm(this)) {
    //         return;
    //     }
    //     
    //     // フォームデータの収集
    //     const formData = new FormData(this);
    //     const data = Object.fromEntries(formData.entries());
    //     
    //     // 送信処理（実際のプロジェクトでは適切なエンドポイントに送信）
    //     submitContactForm(data);
    // });
    
    // Netlify Forms用: ネイティブフォーム送信前のバリデーションのみ実行
    contactForm.addEventListener('submit', function(e) {
        // バリデーション
        if (!validateForm(this)) {
            e.preventDefault();
            return;
        }
        
        // バリデーション成功時はフォームのネイティブ送信を許可
        console.log('Form validation passed, submitting via Netlify Forms');
    });
    
    // リアルタイムバリデーション
    const requiredFields = contactForm.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            validateField(this);
        });
        
        field.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateField(this);
            }
        });
    });
}

/**
 * フォームバリデーション
 */
function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    const fieldType = field.type;
    const fieldName = field.name;
    
    // エラーメッセージ要素を取得または作成
    let errorElement = field.parentNode.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.style.color = '#e53e3e';
        errorElement.style.fontSize = '0.875rem';
        errorElement.style.marginTop = '0.25rem';
        field.parentNode.appendChild(errorElement);
    }
    
    let isValid = true;
    let errorMessage = '';
    
    // 必須チェック
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'この項目は必須です。';
    }
    // メールアドレスのバリデーション
    else if (fieldType === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = '正しいメールアドレスを入力してください。';
        }
    }
    // 電話番号のバリデーション（オプション）
    else if (fieldType === 'tel' && value) {
        const phoneRegex = /^[\d\-\(\)]+$/;
        if (!phoneRegex.test(value.replace(/\s/g, ''))) {
            isValid = false;
            errorMessage = '正しい電話番号を入力してください。';
        }
    }
    
    // スタイルの適用
    if (isValid) {
        field.classList.remove('error');
        field.style.borderColor = '#e2e8f0';
        errorElement.textContent = '';
    } else {
        field.classList.add('error');
        field.style.borderColor = '#e53e3e';
        errorElement.textContent = errorMessage;
    }
    
    return isValid;
}

/**
 * フォーム送信処理
 */
async function submitContactForm(data) {
    const submitBtn = document.querySelector('.contact-form button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    try {
        // 送信中の表示
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 送信中...';
        submitBtn.disabled = true;
        
        // データの詳細な検証
        const validationResult = validateSubmissionData(data);
        if (!validationResult.isValid) {
            throw new Error(validationResult.message);
        }
        
        // フォームデータを整理
        const formattedData = formatFormData(data);
        
        // 実際のフォーム送信処理
        const success = await performFormSubmission(formattedData);
        
        if (success) {
            // 成功メッセージを表示
            showMessage('お問い合わせを送信いたしました。2営業日以内にご返信いたします。', 'success');
            
            // フォームをリセット
            document.getElementById('contactForm').reset();
            
            // エラーメッセージをクリア
            clearFormErrors();
            
            // フォーム送信完了をコンソールに記録
            console.log('Form submission completed successfully', formattedData);
            
            // ページトップにスムーススクロール
            setTimeout(() => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }, 500);
        }
        
    } catch (error) {
        console.error('Form submission error:', error);
        
        // エラーメッセージを表示
        const errorMessage = error.message || 'フォームの送信中にエラーが発生しました。しばらく時間をおいて再度お試しください。';
        showMessage(errorMessage, 'error');
        
    } finally {
        // ボタンを元に戻す
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

/**
 * 送信データの詳細バリデーション
 */
function validateSubmissionData(data) {
    // 必須項目チェック
    const requiredFields = {
        'lastName': 'お名前（姓）',
        'firstName': 'お名前（名）',
        'email': 'メールアドレス',
        'inquiryType': 'お問い合わせ種別',
        'subject': '件名',
        'message': 'お問い合わせ内容',
        'privacy': '個人情報保護方針への同意'
    };
    
    for (const [field, label] of Object.entries(requiredFields)) {
        if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
            return {
                isValid: false,
                message: `${label}が入力されていません。`
            };
        }
    }
    
    // メールアドレスの詳細検証
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    if (!emailRegex.test(data.email)) {
        return {
            isValid: false,
            message: '正しいメールアドレス形式で入力してください。'
        };
    }
    
    // メッセージの文字数制限
    if (data.message.length > 3000) {
        return {
            isValid: false,
            message: 'お問い合わせ内容は3000文字以内で入力してください。'
        };
    }
    
    return { isValid: true };
}

/**
 * フォームデータの整形
 */
function formatFormData(data) {
    return {
        name: `${data.lastName} ${data.firstName}`,
        lastName: data.lastName,
        firstName: data.firstName,
        email: data.email,
        phone: data.phone || '',
        company: data.company || '',
        position: data.position || '',
        inquiryType: data.inquiryType,
        budget: data.budget || '',
        timeline: data.timeline || '',
        subject: data.subject,
        message: data.message,
        privacyConsent: data.privacy === 'on',
        submittedAt: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer
    };
}

/**
 * 実際のフォーム送信処理
 */
async function performFormSubmission(formData) {
    // 複数の送信方法を試行（フォールバック対応）
    const submissionMethods = [
        () => submitViaFormAction(formData),   // フォームアクション（第一優先）
        () => submitViaNetlify(formData),      // Netlify Forms
        () => submitViaFormspree(formData),    // Formspree
        () => submitViaEmailTo(formData),      // EmailJS
        () => submitViaXServer(formData),      // Xサーバー（PHPが設置された場合）
        () => submitViaLocalStorage(formData) // ローカル保存（最終フォールバック）
    ];
    
    for (const method of submissionMethods) {
        try {
            console.log('Trying submission method:', method.name);
            const result = await method();
            if (result) {
                console.log('Submission successful via:', method.name);
                return true;
            }
        } catch (error) {
            console.warn('Submission method failed:', method.name, error);
            continue;
        }
    }
    
    // 全ての方法が失敗した場合はローカル保存
    console.warn('All submission methods failed, falling back to local storage');
    return submitViaLocalStorage(formData);
}

/**
 * フォームアクション送信（ブラウザ標準）
 */
async function submitViaFormAction(formData) {
    try {
        // フォーム要素を取得
        const form = document.getElementById('contactForm');
        if (!form) {
            throw new Error('Form not found');
        }
        
        // 一時的なフォームを作成してデータを設定
        const tempForm = document.createElement('form');
        tempForm.method = 'POST';
        tempForm.style.display = 'none';
        
        // Netlifyフォームの場合
        if (form.hasAttribute('data-netlify')) {
            tempForm.setAttribute('data-netlify', 'true');
            tempForm.name = 'contact';
            
            // honeypotフィールドを追加
            const honeypot = document.createElement('input');
            honeypot.type = 'hidden';
            honeypot.name = 'bot-field';
            honeypot.value = '';
            tempForm.appendChild(honeypot);
        }
        
        // フォームデータを隠しフィールドとして追加
        Object.entries(formData).forEach(([key, value]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value.toString();
            tempForm.appendChild(input);
        });
        
        // フォームをDOMに追加して送信
        document.body.appendChild(tempForm);
        
        // フォーム送信をPromiseでラップ
        return new Promise((resolve, reject) => {
            // 送信成功の場合のリダイレクト先を設定
            tempForm.action = window.location.href + '?submitted=true';
            
            // フォーム送信
            tempForm.submit();
            
            // 一定時間後に成功と判定（実際のリダイレクトが発生するため）
            setTimeout(() => {
                document.body.removeChild(tempForm);
                resolve(true);
            }, 1000);
        });
        
    } catch (error) {
        console.warn('Form action submission failed:', error);
        throw error;
    }
}

/**
 * Xサーバー PHP での送信
 */
async function submitViaXServer(formData) {
    try {
        // フォームデータを準備（CSRFトークンなしで簡単に）
        const submitData = new FormData();
        
        // 全てのフォームデータを追加
        Object.entries(formData).forEach(([key, value]) => {
            submitData.append(key, value.toString());
        });
        
        // Xサーバーのフォーム処理スクリプトに送信
        const response = await fetch('/form/send.php', {
            method: 'POST',
            body: submitData
        });
        
        // レスポンス確認
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        // JSON レスポンスを解析
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Invalid response format');
        }
        
        const result = await response.json();
        
        if (result.success) {
            console.log('Xserver PHP submission successful');
            return true;
        } else {
            console.warn('Xserver PHP submission failed:', result.message);
            throw new Error(result.message || 'PHP submission failed');
        }
        
    } catch (error) {
        console.warn('Xserver submission error:', error);
        throw error;
    }
}

/**
 * Netlify Forms での送信
 */
async function submitViaNetlify(formData) {
    try {
        // Netlifyフォームかどうかを確認
        const form = document.getElementById('contactForm');
        if (!form || !form.hasAttribute('data-netlify')) {
            throw new Error('Not a Netlify form');
        }
        
        const formBody = new URLSearchParams();
        formBody.append('form-name', 'contact');
        
        // honeypot フィールドを追加
        formBody.append('bot-field', '');
        
        // フォームデータを追加
        Object.entries(formData).forEach(([key, value]) => {
            formBody.append(key, value.toString());
        });
        
        const response = await fetch('/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formBody.toString()
        });
        
        if (response.ok) {
            console.log('Netlify form submission successful');
            return true;
        } else {
            throw new Error(`Netlify response: ${response.status}`);
        }
        
    } catch (error) {
        console.warn('Netlify submission failed:', error);
        throw error;
    }
}

/**
 * Formspree での送信
 */
async function submitViaFormspree(formData) {
    // 注意: 実際のプロジェクトでは適切なFormspree IDを設定してください
    const formspreeId = 'demo'; // 実際のIDに置き換え
    
    try {
        const response = await fetch(`https://formspree.io/f/${formspreeId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        return response.ok;
        
    } catch (error) {
        throw new Error('Formspree submission failed');
    }
}

/**
 * EmailJS での送信
 */
async function submitViaEmailTo(formData) {
    // 注意: 実際のプロジェクトでは適切なEmailJS設定を行ってください
    try {
        // EmailJSライブラリが利用可能な場合の処理
        if (typeof emailjs !== 'undefined') {
            const result = await emailjs.send(
                'service_id', // 実際のサービスIDに置き換え
                'template_id', // 実際のテンプレートIDに置き換え
                formData,
                'public_key' // 実際の公開キーに置き換え
            );
            
            return result.status === 200;
        }
        
        throw new Error('EmailJS not available');
        
    } catch (error) {
        throw new Error('EmailJS submission failed');
    }
}

/**
 * ローカルストレージでの一時保存（フォールバック）
 */
function submitViaLocalStorage(formData) {
    try {
        // ローカルストレージに保存
        const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]');
        submissions.push({
            ...formData,
            id: Date.now().toString(),
            status: 'pending'
        });
        
        // 最新の10件のみ保持
        if (submissions.length > 10) {
            submissions.splice(0, submissions.length - 10);
        }
        
        localStorage.setItem('formSubmissions', JSON.stringify(submissions));
        
        // コンソールに保存されたデータを表示（開発用）
        console.log('Form data saved to localStorage:', formData);
        
        // 管理者への通知（コンソール）
        console.warn('Form submission saved locally. Please implement proper backend integration.');
        
        // 開発者向けのデータ確認用関数を提供
        if (typeof window !== 'undefined') {
            window.getFormSubmissions = () => {
                return JSON.parse(localStorage.getItem('formSubmissions') || '[]');
            };
            console.info('Debug: Use window.getFormSubmissions() to view saved form data');
        }
        
        return true;
        
    } catch (error) {
        console.error('Failed to save form data locally:', error);
        return false;
    }
}

/**
 * デバッグ用: フォーム送信データの確認機能
 */
function initFormDebugTools() {
    if (typeof window !== 'undefined') {
        // 開発者向けのデバッグ関数を追加
        window.clearFormSubmissions = () => {
            localStorage.removeItem('formSubmissions');
            console.log('Form submissions cleared from localStorage');
        };
        
        window.exportFormSubmissions = () => {
            const data = JSON.parse(localStorage.getItem('formSubmissions') || '[]');
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `form-submissions-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            console.log('Form submissions exported');
        };
        
        // コンソールにデバッグ情報を表示
        console.groupCollapsed('📋 Form Debug Tools');
        console.log('Available functions:');
        console.log('• window.getFormSubmissions() - View all saved form submissions');
        console.log('• window.clearFormSubmissions() - Clear all saved form data');
        console.log('• window.exportFormSubmissions() - Export form data as JSON file');
        console.groupEnd();
    }
}

/**
 * フォームエラーのクリア
 */
function clearFormErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    const errorFields = document.querySelectorAll('.form-input.error, .form-select.error, .form-textarea.error');
    
    errorMessages.forEach(msg => msg.textContent = '');
    errorFields.forEach(field => {
        field.classList.remove('error');
        field.style.borderColor = '#e2e8f0';
    });
}

/**
 * メッセージ表示機能
 */
function showMessage(message, type = 'info') {
    // 既存のメッセージを削除
    const existingMessage = document.querySelector('.message-popup');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // アイコンとカラーの設定
    const messageConfig = {
        'success': { icon: 'check-circle', color: '#38a169' },
        'error': { icon: 'exclamation-circle', color: '#e53e3e' },
        'warning': { icon: 'exclamation-triangle', color: '#d69e2e' },
        'info': { icon: 'info-circle', color: '#3182ce' }
    };
    
    const config = messageConfig[type] || messageConfig['info'];
    
    // メッセージ要素を作成
    const messageElement = document.createElement('div');
    messageElement.className = `message-popup ${type}`;
    messageElement.innerHTML = `
        <div class="message-content">
            <i class="fas fa-${config.icon}"></i>
            <span class="message-text">${message}</span>
            <button class="message-close" onclick="this.parentNode.parentNode.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // スタイルを設定
    messageElement.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 10000;
        max-width: 450px;
        min-width: 320px;
        padding: 1rem;
        background: ${config.color};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
        font-family: 'Noto Sans JP', sans-serif;
        line-height: 1.5;
    `;
    
    messageElement.querySelector('.message-content').style.cssText = `
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
    `;
    
    messageElement.querySelector('.message-text').style.cssText = `
        flex: 1;
        word-wrap: break-word;
    `;
    
    messageElement.querySelector('.message-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1rem;
        padding: 0.25rem;
        border-radius: 0.25rem;
        transition: background-color 0.2s ease;
        flex-shrink: 0;
        margin-top: -0.125rem;
    `;
    
    // クローズボタンのホバー効果
    const closeButton = messageElement.querySelector('.message-close');
    closeButton.addEventListener('mouseenter', () => {
        closeButton.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
    });
    closeButton.addEventListener('mouseleave', () => {
        closeButton.style.backgroundColor = 'transparent';
    });
    
    // DOMに追加
    document.body.appendChild(messageElement);
    
    // アニメーション
    setTimeout(() => {
        messageElement.style.transform = 'translateX(0)';
    }, 100);
    
    // エラーメッセージは8秒、その他は5秒後に自動削除
    const autoCloseDelay = type === 'error' ? 8000 : 5000;
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.style.transform = 'translateX(100%)';
            setTimeout(() => {
                messageElement.remove();
            }, 300);
        }
    }, autoCloseDelay);
}

/**
 * FAQ機能
 */
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', function() {
                const isActive = item.classList.contains('active');
                
                // 全てのFAQを閉じる
                faqItems.forEach(faq => {
                    faq.classList.remove('active');
                });
                
                // クリックされたFAQが閉じていた場合は開く
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });
}

/**
 * スクロールアニメーション
 */
function initScrollAnimations() {
    // Intersection Observer APIを使用したスクロールアニメーション
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // アニメーション対象要素を設定
    const animateElements = document.querySelectorAll(`
        .service-card,
        .feature-item,
        .value-card,
        .method-card,
        .info-card,
        .business-detail .detail-content,
        .stats-card
    `);
    
    animateElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

/**
 * パフォーマンス最適化
 */
// 画像の遅延読み込み
function initLazyLoading() {
    if ('loading' in HTMLImageElement.prototype) {
        // ネイティブの遅延読み込みがサポートされている場合
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });
    } else {
        // Intersection Observer を使用したフォールバック
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

/**
 * ユーティリティ関数
 */

// デバウンス関数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// スロットル関数
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 現在のページのナビゲーションリンクをアクティブにする
function setActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;
        if (linkPath === currentPath || 
            (currentPath.endsWith('/') && linkPath === currentPath.slice(0, -1)) ||
            (linkPath.endsWith('/') && currentPath === linkPath.slice(0, -1))) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ページ読み込み時にアクティブリンクを設定
window.addEventListener('load', setActiveNavLink);

/**
 * エラーハンドリング
 */
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    // 本番環境では適切なエラーレポーティングサービスに送信
});

// 未処理のPromise拒否をキャッチ
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled Promise Rejection:', e.reason);
    e.preventDefault(); // デフォルトの動作を防ぐ
});

/**
 * Google Analytics (仮想実装)
 * 実際のプロジェクトでは適切なトラッキングIDを設定
 */
function initAnalytics() {
    // Google Analytics 4 の実装例
    /*
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_MEASUREMENT_ID');
    */
    
    // イベント追跡の例
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function() {
            // gtag('event', 'click', {
            //     event_category: 'engagement',
            //     event_label: this.textContent.trim()
            // });
        });
    });
}

// 初期化（必要に応じてコメントアウト）
// initAnalytics();