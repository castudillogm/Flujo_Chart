/**
 * AntigravityFile for Draw.io
 * Stores diagram data in Firebase Firestore
 */
AntigravityFile = function (ui, data, title) {
    DrawioFile.call(this, ui, data);
    this.title = title;
};

// Extends DrawioFile
mxUtils.extend(AntigravityFile, DrawioFile);

AntigravityFile.prototype.getMode = function () {
    return 'antigravity';
};

AntigravityFile.prototype.getTitle = function () {
    return this.title;
};

AntigravityFile.prototype.save = function (revision, success, error) {
    this.saveFile(revision, success, error);
};

AntigravityFile.prototype.saveFile = async function (revision, success, error) {
    const { doc, setDoc, serverTimestamp } = window.antigravityFirebaseFirestore;
    const db = window.antigravityAuthService.db;
    const user = window.antigravityAuthService.user;

    if (!user) {
        if (error) error(new Error("Debes iniciar sesión para guardar en la nube."));
        return;
    }

    try {
        const fileData = {
            title: this.title,
            data: this.ui.getFileData(), // Get current XML from UI
            updatedAt: serverTimestamp(),
            owner: user.email,
            ownerId: user.uid
        };

        const docId = this.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + "_" + user.uid;
        this.docId = docId; // Store for collab
        await setDoc(doc(db, "designs", docId), fileData, { merge: true });

        this.setModified(false);
        if (success) success();

        // Start collaboration listener if not active
        if (!this.collabListener) {
            this.startCollaboration();
        }
    } catch (e) {
        if (error) error(e);
    }
};

AntigravityFile.prototype.startCollaboration = function () {
    const { doc, onSnapshot } = window.antigravityFirebaseFirestore;
    const db = window.antigravityAuthService.db;

    this.collabListener = onSnapshot(doc(db, "designs", this.docId), (snapshot) => {
        const data = snapshot.data();
        if (data && data.data !== this.ui.getFileData()) {
            // Apply remote changes to UI
            this.ui.setFileData(data.data);
            console.log("Sincronización en tiempo real aplicada.");
        }
    });
};

AntigravityFile.prototype.close = function () {
    if (this.collabListener) {
        this.collabListener(); // Unsubscribe
    }
};

// ... More methods would be needed for a full implementation, 
// including sharing and real-time sync hooks.
