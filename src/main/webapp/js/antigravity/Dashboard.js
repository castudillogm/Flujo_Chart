/**
 * Dashboard for Antigravity Drawio
 * Represents a gallery view of the user's designs in Firestore
 */
(function () {
    class AntigravityDashboard {
        constructor() {
            this.container = null;
            this.init();
        }

        init() {
            this.createOverlay();
            this.createModal();
        }

        createOverlay() {
            this.overlay = document.createElement('div');
            this.overlay.className = 'antigravity-dashboard-overlay';
            this.overlay.style.cssText = `
                position: fixed;
                top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(15, 23, 42, 0.4);
                backdrop-filter: blur(8px);
                z-index: 10000;
                display: none;
                justify-content: center;
                align-items: center;
            `;
            document.body.appendChild(this.overlay);
        }

        createModal() {
            this.container = document.createElement('div');
            this.container.className = 'antigravity-dashboard-modal';
            this.container.style.cssText = `
                background: white;
                width: 80%;
                max-width: 900px;
                height: 80%;
                border-radius: 12px;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
                display: flex;
                flex-direction: column;
                overflow: hidden;
            `;

            this.container.innerHTML = `
                <div style="padding: 20px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="margin: 0; color: #0f172a; font-size: 20px;">Mis Diseños en Antigravity Cloud</h2>
                    <button id="close-dashboard" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #64748b;">&times;</button>
                </div>
                <div id="designs-grid" style="flex: 1; padding: 24px; display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px; overflow-y: auto;">
                    <p style="grid-column: 1 / -1; text-align: center; color: #94a3b8; padding-top: 40px;">Cargando tus diseños...</p>
                </div>
            `;

            this.overlay.appendChild(this.container);
            this.container.querySelector('#close-dashboard').onclick = () => this.hide();
        }

        async loadDesigns() {
            const grid = this.container.querySelector('#designs-grid');
            const { collection, query, where, getDocs } = window.antigravityFirebaseFirestore;
            const db = window.antigravityAuthService.db;
            const user = window.antigravityAuthService.user;

            if (!user) return;

            grid.innerHTML = '';

            try {
                const q = query(collection(db, "designs"), where("ownerId", "==", user.uid));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #94a3b8; padding-top: 40px;">Aún no tienes diseños guardados en la nube.</p>';
                    return;
                }

                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    const card = this.createCard(doc.id, data);
                    grid.appendChild(card);
                });
            } catch (e) {
                grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: #ef4444; padding-top: 40px;">Error al cargar diseños: ${e.message}</p>`;
            }
        }

        createCard(id, data) {
            const card = document.createElement('div');
            card.style.cssText = `
                background: #f1f5f9;
                border-radius: 8px;
                padding: 16px;
                text-align: center;
                cursor: pointer;
                transition: transform 0.2s, background 0.2s;
            `;
            card.innerHTML = `
                <div style="background: white; border-radius: 4px; height: 100px; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; color: #cbd5e1;">
                    <img src="images/file.png" width="40">
                </div>
                <h3 style="font-size: 14px; margin: 0; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${data.title}</h3>
                <p style="font-size: 11px; color: #94a3b8; margin: 4px 0 0;">${data.updatedAt?.toDate().toLocaleDateString() || 'Hoy'}</p>
            `;

            card.onclick = () => {
                const xml = data.data;
                const title = data.title;

                // Trigger the Draw.io loading process
                if (window.EditorUi && window.EditorUi.debug) {
                    console.log("Cargando desde Antigravity Cloud:", title);
                }

                // If App instance is available, use it to load the XML
                if (window.Editor) {
                    const ui = window.EditorUi.prototype; // This might be tricky, usually the instance is needed
                    // Better: use the global App instance if available
                    if (window.editorUi) {
                        window.editorUi.setFileData(xml);
                        window.editorUi.setProjectName(title);
                        // Mark as an Antigravity file for subsequent saves
                        window.editorUi.currentFile = new AntigravityFile(window.editorUi, xml, title);
                    }
                }

                this.hide();
            };

            return card;
        }

        show() {
            this.overlay.style.display = 'flex';
            this.loadDesigns();
        }

        hide() {
            this.overlay.style.display = 'none';
        }
    }

    window.AntigravityDashboard = AntigravityDashboard;
})();
