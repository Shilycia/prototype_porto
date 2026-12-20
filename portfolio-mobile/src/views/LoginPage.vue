<template>
  <ion-page>
    <ion-content :fullscreen="true" class="ion-padding ion-text-center">
      <div class="login-wrapper">
        <!-- Cosmic Ambient Glow -->
        <div class="glow-orb" />

        <!-- Logo / Branding Section -->
        <div class="brand-section">
          <div class="logo-circle">
            <ion-icon :icon="shieldCheckmarkOutline" class="logo-icon" />
          </div>
          <h1 class="brand-title">Nara Studio</h1>
          <p class="brand-subtitle">Portfolio Management CMS</p>
          <span class="badge-tag">Admin Access</span>
        </div>

        <!-- Login Form Card -->
        <div class="glass-panel form-card">
          <h2 class="form-title">Masuk ke Sistem</h2>
          <p class="form-desc">Masukkan kredensial akun admin untuk mengelola portofolio.</p>

          <form @submit.prevent="handleLogin">
            <ion-item class="custom-input-item" lines="none">
              <ion-icon :icon="personOutline" slot="start" class="input-icon" />
              <ion-input
                v-model="username"
                type="text"
                placeholder="Username Admin"
                required
                autocomplete="username"
              />
            </ion-item>

            <ion-item class="custom-input-item" lines="none">
              <ion-icon :icon="lockClosedOutline" slot="start" class="input-icon" />
              <ion-input
                v-model="password"
                type="password"
                placeholder="Kata Sandi"
                required
                autocomplete="current-password"
              />
            </ion-item>

            <ion-button
              expand="block"
              type="submit"
              class="login-btn"
              :disabled="loading"
            >
              <ion-spinner v-if="loading" name="crescent" slot="start" />
              <ion-icon v-else :icon="logInOutline" slot="start" />
              <span>{{ loading ? 'Memverifikasi...' : 'Masuk Dashboard' }}</span>
            </ion-button>
          </form>
        </div>

        <!-- Server Endpoint Quick Config -->
        <div class="server-config-wrap">
          <button type="button" class="server-toggle-btn" @click="showServerConfig = !showServerConfig">
            <span class="security-dot" />
            <span>API: {{ apiUrlInput }}</span>
          </button>

          <div v-if="showServerConfig" class="glass-panel server-box">
            <ion-item class="custom-input-item" lines="none">
              <ion-input v-model="apiUrlInput" type="url" placeholder="http://43.173.33.116:3001" />
            </ion-item>
            <div class="server-actions">
              <ion-button size="small" fill="outline" class="upload-btn" @click="apiUrlInput = 'http://43.173.33.116:3001'">Cloud</ion-button>
              <ion-button size="small" fill="outline" class="upload-btn" @click="apiUrlInput = 'http://10.0.2.2:3001'">Emulator</ion-button>
              <ion-button size="small" fill="outline" class="upload-btn" @click="apiUrlInput = 'http://localhost:3001'">Local</ion-button>
              <ion-button size="small" class="save-api-mini" @click="testAndSaveApi">Tes &amp; Simpan</ion-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Toast Alert -->
      <ion-toast
        :is-open="showToast"
        :message="toastMessage"
        :color="toastColor"
        :duration="3000"
        @didDismiss="showToast = false"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonIcon,
  IonSpinner,
  IonToast,
} from '@ionic/vue';
import {
  shieldCheckmarkOutline,
  personOutline,
  lockClosedOutline,
  logInOutline,
} from 'ionicons/icons';
import { authService, getApiBaseUrl, setApiBaseUrl, healthService } from '@/services/api';

const router = useRouter();

const username = ref('');
const password = ref('');
const loading = ref(false);
const showServerConfig = ref(false);
const apiUrlInput = ref(getApiBaseUrl());

const showToast = ref(false);
const toastMessage = ref('');
const toastColor = ref('danger');

onMounted(() => {
  // If already authenticated, redirect to dashboard
  if (authService.isAuthenticated()) {
    router.replace('/tabs/dashboard');
  }
});

const testAndSaveApi = async () => {
  try {
    setApiBaseUrl(apiUrlInput.value);
    await healthService.check(apiUrlInput.value);
    toastColor.value = 'success';
    toastMessage.value = `Server API terhubung (${getApiBaseUrl()})`;
    showToast.value = true;
  } catch (err: any) {
    toastColor.value = 'danger';
    toastMessage.value = err.message || 'Server API tidak dapat dijangkau.';
    showToast.value = true;
  }
};

const handleLogin = async () => {
  if (!username.value || !password.value) return;

  loading.value = true;
  try {
    const res = await authService.login(username.value, password.value);
    toastColor.value = 'success';
    toastMessage.value = res.message || 'Login berhasil! Mengalihkan ke dashboard...';
    showToast.value = true;

    setTimeout(() => {
      router.replace('/tabs/dashboard');
    }, 400);
  } catch (err: any) {
    toastColor.value = 'danger';
    toastMessage.value = err.message || 'Username atau password salah.';
    showToast.value = true;
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-wrapper {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  position: relative;
}

.glow-orb {
  position: absolute;
  top: 15%;
  width: 250px;
  height: 250px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(147, 51, 234, 0.25) 0%, rgba(217, 70, 239, 0.1) 60%, transparent 80%);
  filter: blur(40px);
  pointer-events: none;
}

.brand-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 28px;
  position: relative;
  z-index: 1;
}

.logo-circle {
  width: 68px;
  height: 68px;
  border-radius: 9999px;
  background: rgba(196, 181, 253, 0.12);
  border: 1px solid rgba(196, 181, 253, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.logo-icon {
  font-size: 32px;
  color: #ddd6fe;
}

.brand-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0 0 4px 0;
  color: #f4f4f6;
}

.brand-subtitle {
  font-size: 13px;
  color: #94a3b8;
  margin: 0 0 14px 0;
  font-weight: 500;
}

.badge-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  padding: 4px 10px;
  border-radius: 9999px;
  background: rgba(168, 85, 247, 0.12);
  border: 1px solid rgba(168, 85, 247, 0.3);
  color: #c084fc;
}

.form-card {
  width: 100%;
  max-width: 380px;
  padding: 28px 22px;
  text-align: left;
  border-radius: 24px;
  border: 1px solid rgba(168, 85, 247, 0.25);
  background: rgba(18, 14, 28, 0.75);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.6);
}

.form-title {
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
  margin: 0 0 6px 0;
}

.form-desc {
  font-size: 13px;
  color: #94a3b8;
  margin: 0 0 22px 0;
  line-height: 1.5;
}

.custom-input-item:focus-within {
  border-color: #c084fc;
  box-shadow: 0 0 20px rgba(192, 132, 252, 0.25);
}

.input-icon {
  color: #c084fc;
  font-size: 20px;
  margin-right: 10px;
}

.login-btn {
  --background: #f4f4f6;
  --color: #09090b;
  --border-radius: 9999px;
  font-weight: 700;
  margin-top: 22px;
  height: 50px;
  font-size: 15px;
}

.server-config-wrap {
  width: 100%;
  max-width: 380px;
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.server-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 9999px;
  padding: 6px 14px;
  font-size: 11px;
  color: #a1a1aa;
  cursor: pointer;
}

.server-box {
  width: 100%;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.server-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: space-between;
  align-items: center;
}

.save-api-mini {
  --background: #f4f4f6;
  --color: #09090b;
  --border-radius: 9999px;
  font-weight: 700;
  font-size: 11px;
}

.security-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.05em;
}

.security-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}
</style>
