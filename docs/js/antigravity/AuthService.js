/**
 * AuthService for Antigravity Drawio
 * Handles Firebase Auth (Google + Email/Password)
 */
(function () {
    // Import names for clarity
    const { initializeApp } = window.antigravityFirebaseApp;
    const {
        getAuth,
        signInWithPopup,
        GoogleAuthProvider,
        createUserWithEmailAndPassword,
        signInWithEmailAndPassword,
        onAuthStateChanged,
        sendEmailVerification,
        signOut,
        updatePassword,
        OAuthProvider
    } = window.antigravityFirebaseAuth;
    const { getFirestore } = window.antigravityFirebaseFirestore;

    class AntigravityAuthService {
        constructor() {
            this.app = initializeApp(antigravityFirebaseConfig);
            this.auth = getAuth(this.app);
            this.db = getFirestore(this.app);
            this.user = null;
            this.onUserChanged = null;

            onAuthStateChanged(this.auth, (user) => {
                this.user = user;
                if (this.onUserChanged) this.onUserChanged(user);

                // Check if password change is forced (for independent users)
                if (user && !user.isAnonymous && user.providerData[0].providerId === 'password') {
                    this.checkForcePasswordChange(user);
                }
            });
        }

        async loginWithGoogle() {
            const provider = new GoogleAuthProvider();
            try {
                const result = await signInWithPopup(this.auth, provider);
                return result.user;
            } catch (error) {
                console.error("Google Login Error", error);
                throw error;
            }
        }

        async loginWithMicrosoft() {
            const provider = new OAuthProvider('microsoft.com');
            try {
                const result = await signInWithPopup(this.auth, provider);
                return result.user;
            } catch (error) {
                console.error("Microsoft Login Error", error);
                throw error;
            }
        }

        async loginWithEmail(email, password) {
            try {
                const result = await signInWithEmailAndPassword(this.auth, email, password);
                return result.user;
            } catch (error) {
                console.error("Email Login Error", error);
                throw error;
            }
        }

        async logout() {
            return signOut(this.auth);
        }

        async changePassword(newPassword) {
            if (this.user) {
                return updatePassword(this.user, newPassword);
            }
        }

        checkForcePasswordChange(user) {
            // Logic to determine if it's the first login 
            // This could use metadata.lastSignInTime vs metadata.creationTime
            const isFirstLogin = user.metadata.lastSignInTime === user.metadata.creationTime;
            if (isFirstLogin) {
                window.dispatchEvent(new CustomEvent('antigravity-force-password-change'));
            }
        }

        listen(callback) {
            this.onUserChanged = callback;
            if (this.user) callback(this.user);
        }
    }

    window.AntigravityAuthService = AntigravityAuthService;
})();
