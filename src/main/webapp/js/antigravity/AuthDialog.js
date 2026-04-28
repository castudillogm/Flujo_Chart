/**
 * AuthDialog for Antigravity Drawio
 * Represents a premium modal for user auth (Google + Email)
 */
(function () {
    class AntigravityAuthDialog {
        constructor() {
            this.container = null;
            this.init();
        }

        init() {
            this.createOverlay();
            this.createModal();
            this.bindEvents();
        }

        createOverlay() {
            this.overlay = document.createElement('div');
            this.overlay.className = 'antigravity-auth-overlay';
            this.overlay.style.cssText = `
                position: fixed;
                top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(15, 23, 42, 0.4);
                backdrop-filter: blur(8px);
                z-index: 10000;
                display: none;
                justify-content: center;
                align-items: center;
                transition: opacity 0.3s ease;
            `;
        }

        createModal() {
            this.container = document.createElement('div');
            this.container.className = 'antigravity-auth-modal';
            this.container.style.cssText = `
                background: white;
                width: 400px;
                border-radius: 12px;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                padding: 32px;
                border: 1px solid rgba(0, 0, 0, 0.05);
                font-family: 'Inter', sans-serif;
            `;

            this.container.innerHTML = `
                <div style="text-align: center; margin-bottom: 24px;">
                    <h2 style="color: #0f172a; margin: 0 0 8px 0; font-weight: 600;">Bienvenido</h2>
                    <p style="color: #64748b; font-size: 14px; margin: 0;">Gestiona tus diseños en Antigravity Cloud</p>
                </div>

                <form id="auth-form">
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 14px; color: #475569; margin-bottom: 6px;">Email</label>
                        <input type="email" id="auth-email" placeholder="ejemplo@correo.com" required 
                            style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; outline: none;">
                    </div>
                    <div style="margin-bottom: 24px;">
                        <label style="display: block; font-size: 14px; color: #475569; margin-bottom: 6px;">Contraseña</label>
                        <input type="password" id="auth-password" placeholder="••••••••" required 
                            style="width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; outline: none;">
                    </div>

                    <button type="submit" style="width: 100%; background: #0f172a; color: white; padding: 12px; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; transition: background 0.2s;">
                        Continuar
                    </button>
                </form>

                <div style="margin: 20px 0; display: flex; align-items: center; color: #94a3b8; font-size: 12px;">
                    <hr style="flex: 1; border: 0; border-top: 1px solid #e2e8f0;">
                    <span style="padding: 0 10px;">O TAMBIÉN</span>
                    <hr style="flex: 1; border: 0; border-top: 1px solid #e2e8f0;">
                </div>

                <button id="google-login-btn" style="width: 100%; background: white; color: #1e293b; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; transition: background 0.2s; margin-bottom: 10px;">
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width="18">
                    Continuar con Google
                </button>

                <button id="microsoft-login-btn" style="width: 100%; background: white; color: #1e293b; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; transition: background 0.2s;">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" width="18">
                    Continuar con Microsoft
                </button>
                
                <p id="auth-error" style="color: #ef4444; font-size: 12px; margin-top: 16px; text-align: center; display: none;"></p>
            `;

            this.overlay.appendChild(this.container);
        }

        bindEvents() {
            const form = this.container.querySelector('#auth-form');
            const googleBtn = this.container.querySelector('#google-login-btn');

            form.onsubmit = async (e) => {
                e.preventDefault();
                const email = this.container.querySelector('#auth-email').value;
                const password = this.container.querySelector('#auth-password').value;
                const errorEl = this.container.querySelector('#auth-error');

                errorEl.style.display = 'none';

                try {
                    await window.antigravityAuthService.loginWithEmail(email, password);
                    this.hide();
                } catch (error) {
                    errorEl.innerText = error.message;
                    errorEl.style.display = 'block';
                }
            };

            googleBtn.onclick = async () => {
                try {
                    await window.antigravityAuthService.loginWithGoogle();
                    this.hide();
                } catch (error) {
                    alert("Error Google Login: " + error.message);
                }
            };

            const microsoftBtn = this.container.querySelector('#microsoft-login-btn');
            microsoftBtn.onclick = async () => {
                try {
                    await window.antigravityAuthService.loginWithMicrosoft();
                    this.hide();
                } catch (error) {
                    alert("Error Microsoft Login: " + error.message);
                }
            };
        }

        show() {
            if (!this.overlay.parentNode) {
                document.body.appendChild(this.overlay);
            }
            this.overlay.style.display = 'flex';
        }

        hide() {
            this.overlay.style.display = 'none';
        }
    }

    window.AntigravityAuthDialog = AntigravityAuthDialog;
})();
