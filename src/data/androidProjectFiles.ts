export interface AndroidSourceFile {
  id: string;
  path: string;
  name: string;
  group:
    | 'Manifest & Resources'
    | 'Gradle Scripts'
    | 'Kotlin Core & Data'
    | 'Kotlin UI & Theme'
    | 'GitHub Actions & Docs';
  language: 'kotlin' | 'xml' | 'gradle' | 'properties' | 'proguard' | 'yaml' | 'markdown';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    id: 'manifest',
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary:
      'Inclui bloco <queries> para com.whatsapp, com.whatsapp.w4b e intent VIEW https para Android 11 a 15+.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Necessário no Android 11 (API 30) a 15+ para abrir WhatsApp e WhatsApp Business -->
    <queries>
        <package android:name="com.whatsapp" />
        <package android:name="com.whatsapp.w4b" />
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <category android:name="android.intent.category.BROWSABLE" />
            <data android:scheme="https" />
        </intent>
    </queries>

    <application
        android:allowBackup="false"
        android:fullBackupContent="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:usesCleartextTraffic="false"
        android:theme="@style/Theme.GestaoOffline">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:alwaysRetainTaskState="true"
            android:resizeableActivity="true"
            android:configChanges="orientation|screenSize|screenLayout|smallestScreenSize"
            android:windowSoftInputMode="adjustResize"
            android:theme="@style/Theme.GestaoOffline">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
`,
  },
  {
    id: 'app-gradle',
    path: 'app/build.gradle.kts',
    name: 'build.gradle.kts (:app)',
    group: 'Gradle Scripts',
    language: 'gradle',
    summary:
      'Configuração do módulo app com minSdk 24, targetSdk 35, Kotlin 2.0.21 e Jetpack Compose Material 3.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.gestaooffline.financeiro"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.gestaooffline.financeiro"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    // Define o nome final do APK gerado no Android Studio e no GitHub Actions
    applicationVariants.all {
        val variantName = name
        outputs.all {
            val outputImpl = this as com.android.build.gradle.internal.api.BaseVariantOutputImpl
            outputImpl.outputFileName = "Minha-Contabilidade-v\${defaultConfig.versionName}-\$variantName.apk"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.12.01")
    implementation(composeBom)
    androidTestImplementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    id: 'root-gradle',
    path: 'build.gradle.kts',
    name: 'build.gradle.kts (Project)',
    group: 'Gradle Scripts',
    language: 'gradle',
    summary: 'Declaração dos plugins Android Application, Kotlin e Compose Compiler.',
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    id: 'settings-gradle',
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    group: 'Gradle Scripts',
    language: 'gradle',
    summary: 'Nome do projeto e repositórios Maven/Google.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "MinhaContabilidade"
include(":app")
`,
  },
  {
    id: 'gradle-properties',
    path: 'gradle.properties',
    name: 'gradle.properties',
    group: 'Gradle Scripts',
    language: 'properties',
    summary: 'Flags recomendadas para builds Kotlin/Compose no Android Studio e no GitHub Actions.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.caching=true
android.useAndroidX=true
android.enableJetifier=false
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    id: 'gradle-wrapper-properties',
    path: 'gradle/wrapper/gradle-wrapper.properties',
    name: 'gradle-wrapper.properties',
    group: 'Gradle Scripts',
    language: 'properties',
    summary: 'Fixa a versão do Gradle (8.10.2) compatível com AGP 8.7.3, Kotlin 2.0.21 e Java 17.',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.10.2-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    id: 'proguard',
    path: 'app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    group: 'Gradle Scripts',
    language: 'proguard',
    summary: 'Regras de proteção para build release com R8 (evita quebra de modelos, JSON e HMAC em produção).',
    content: `# Preserva classes de modelo, repositório, segurança e utilitários internos
-keepclassmembers class com.gestaooffline.financeiro.data.** { *; }
-keep class com.gestaooffline.financeiro.data.** { *; }
-keep class com.gestaooffline.financeiro.core.SecurityManager { *; }
-keep class com.gestaooffline.financeiro.util.FormatAndIntentUtils { *; }
-dontwarn org.json.**
`,
  },
  {
    id: 'strings-xml',
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary: 'Nome do aplicativo exibido no launcher do Android.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Minha Contabilidade</string>
</resources>
`,
  },
  {
    id: 'themes-xml',
    path: 'app/src/main/res/values/themes.xml',
    name: 'themes.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary: 'Tema base escuro nativo sem dependência de AppCompat.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.GestaoOffline" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#0B0F14</item>
        <item name="android:statusBarColor">#0B0F14</item>
        <item name="android:navigationBarColor">#0B0F14</item>
    </style>
</resources>
`,
  },
  {
    id: 'main-activity',
    path: 'app/src/main/java/com/gestaooffline/financeiro/MainActivity.kt',
    name: 'MainActivity.kt',
    group: 'Kotlin Core & Data',
    language: 'kotlin',
    summary:
      'Ponto de entrada em Compose: controla fluxo de bloqueio por SharedPreferences, painel admin oculto e tela principal.',
    content: `package com.gestaooffline.financeiro

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import com.gestaooffline.financeiro.core.SecurityManager
import com.gestaooffline.financeiro.data.FinanceRepository
import com.gestaooffline.financeiro.ui.screens.ActivationScreen
import com.gestaooffline.financeiro.ui.screens.AdminLicenseGeneratorScreen
import com.gestaooffline.financeiro.ui.screens.AdminLoginScreen
import com.gestaooffline.financeiro.ui.screens.FinanceDashboardScreen
import com.gestaooffline.financeiro.ui.theme.GestaoOfflineTheme
import com.gestaooffline.financeiro.ui.theme.ProvideResponsiveLayout

private enum class AppRoute {
    ACTIVATION,
    ADMIN_LOGIN,
    ADMIN_GENERATOR,
    DASHBOARD
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.parseColor("#0B0F14"))
        )
        setContent {
            GestaoOfflineTheme {
                ProvideResponsiveLayout {
                    Surface(modifier = Modifier.fillMaxSize()) {
                        GestaoOfflineRoot()
                    }
                }
            }
        }
    }
}

@Composable
private fun GestaoOfflineRoot() {
    val context = LocalContext.current
    val repository = remember(context) { FinanceRepository(context.applicationContext) }
    val deviceCode = remember(context) { SecurityManager.getDeviceCode(context.applicationContext) }

    var currentRoute by remember {
        mutableStateOf(
            if (repository.isAppUnlocked(deviceCode)) AppRoute.DASHBOARD else AppRoute.ACTIVATION
        )
    }
    // Sessão administrativa apenas em memória (nunca grava ativação falsa no disco)
    var isAdminSession by remember { mutableStateOf(false) }

    Crossfade(targetState = currentRoute, label = "app_navigation") { route ->
        when (route) {
            AppRoute.ACTIVATION -> ActivationScreen(
                deviceCode = deviceCode,
                onUnlocked = { validatedCode ->
                    isAdminSession = false
                    repository.setAppUnlocked(true, validatedCode)
                    currentRoute = AppRoute.DASHBOARD
                },
                onOpenAdminLogin = {
                    currentRoute = AppRoute.ADMIN_LOGIN
                }
            )

            AppRoute.ADMIN_LOGIN -> AdminLoginScreen(
                onAuthenticated = {
                    isAdminSession = true
                    currentRoute = AppRoute.ADMIN_GENERATOR
                },
                onBack = {
                    isAdminSession = false
                    currentRoute = AppRoute.ACTIVATION
                }
            )

            AppRoute.ADMIN_GENERATOR -> AdminLicenseGeneratorScreen(
                currentDeviceCode = deviceCode,
                onBackToActivation = {
                    isAdminSession = false
                    currentRoute = if (repository.isAppUnlocked(deviceCode)) {
                        AppRoute.DASHBOARD
                    } else {
                        AppRoute.ACTIVATION
                    }
                },
                onUseAsRegularUser = {
                    // Permite ao administrador autenticado abrir o app sem burlar o armazenamento de licença
                    isAdminSession = true
                    currentRoute = AppRoute.DASHBOARD
                },
                onActivateThisDevice = { legitimateKey ->
                    // Ativa oficialmente este aparelho usando a chave HMAC-SHA256 legítima
                    repository.setAppUnlocked(true, legitimateKey)
                    isAdminSession = true
                    currentRoute = AppRoute.DASHBOARD
                }
            )

            AppRoute.DASHBOARD -> FinanceDashboardScreen(
                repository = repository,
                deviceCode = deviceCode,
                onOpenAdminPanel = if (isAdminSession) {
                    { currentRoute = AppRoute.ADMIN_GENERATOR }
                } else {
                    null
                }
            )
        }
    }
}
`,
  },
  {
    id: 'security-manager',
    path: 'app/src/main/java/com/gestaooffline/financeiro/core/SecurityManager.kt',
    name: 'SecurityManager.kt',
    group: 'Kotlin Core & Data',
    language: 'kotlin',
    summary:
      'Gera código do aparelho via ANDROID_ID + SHA-256, valida licenças com HmacSHA256 e confere login admin apenas por hashes SHA-256.',
    content: `package com.gestaooffline.financeiro.core

import android.annotation.SuppressLint
import android.content.Context
import android.provider.Settings
import java.security.MessageDigest
import java.text.Normalizer
import java.util.Locale
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

object SecurityManager {

    private const val MASTER_SECRET_KEY = "CHAVE_SECRETA_GESTAO_2026_#99"
    private const val HMAC_ALGORITHM = "HmacSHA256"

    // Alfabeto seguro de 32 caracteres (sem O, 0, I, 1).
    // Como 32 = 2^5, o uso de (byte and 0x1F) elimina viés estatístico.
    private const val SAFE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

    // Hashes SHA-256 pré-calculados (nenhuma credencial em texto puro no código)
    private const val ADMIN_USER_SHA256 =
        "1877456b99f5f209c6ac10f4b3eda23df4e85346d983a7e72fd92804388b8d6c"
    private const val ADMIN_PASS_SHA256 =
        "ba24f02d3089f1610bc37aa468a62e775c4200ad439cc6193b8ead3dca8f0b43"
    private const val ADMIN_CONFIRM_SHA256 =
        "3ebf7a087f79ad7fb361e356b99d3f4a7b6916d7cb8e950be6e2bcb971daa6c6"

    @SuppressLint("HardwareIds")
    fun getDeviceCode(context: Context): String {
        val rawAndroidId = Settings.Secure.getString(
            context.contentResolver,
            Settings.Secure.ANDROID_ID
        ).orEmpty().trim()

        val source = if (rawAndroidId.isNotEmpty()) rawAndroidId else "ANDROID_ID_INDISPONIVEL"
        val hashBytes = sha256Bytes(source)
        return bytesToFormattedCode(hashBytes)
    }

    /**
     * Sanitiza mensagens coladas do WhatsApp removendo a frase
     * "código aparelho cliente", acentos, espaços, hífens e quebras de linha.
     * Retorna no máximo 8 caracteres válidos formatados como XXXX-XXXX.
     */
    fun sanitizeDeviceCodeInput(rawInput: String): String {
        val withoutAccents = Normalizer.normalize(rawInput, Normalizer.Form.NFD)
            .replace(Regex("\\\\p{InCombiningDiacriticalMarks}+"), "")

        val withoutHeaderPhrase = withoutAccents.replace(
            Regex("codigo\\\\s*aparelho\\\\s*cliente", RegexOption.IGNORE_CASE),
            ""
        )

        val cleaned = withoutHeaderPhrase
            .uppercase(Locale.ROOT)
            .filter { it in SAFE_ALPHABET }
            .take(8)

        return if (cleaned.length > 4) {
            "\${cleaned.substring(0, 4)}-\${cleaned.substring(4)}"
        } else {
            cleaned
        }
    }

    /**
     * Gera o código de licença esperado no formato XXXX-XXXX via HmacSHA256.
     * Retorna string vazia caso o código do aparelho não tenha 8 caracteres válidos.
     */
    fun generateLicenseCode(rawDeviceCode: String): String {
        val normalizedDeviceCode = sanitizeDeviceCodeInput(rawDeviceCode)
        if (normalizedDeviceCode.length != 9) return ""

        val mac = Mac.getInstance(HMAC_ALGORITHM)
        val secretKeySpec = SecretKeySpec(
            MASTER_SECRET_KEY.toByteArray(Charsets.UTF_8),
            HMAC_ALGORITHM
        )
        mac.init(secretKeySpec)
        val hmacBytes = mac.doFinal(normalizedDeviceCode.toByteArray(Charsets.UTF_8))
        return bytesToFormattedCode(hmacBytes)
    }

    fun validateAccessCode(deviceCode: String, typedAccessCode: String): Boolean {
        val expectedCode = generateLicenseCode(deviceCode)
        val candidateCode = sanitizeDeviceCodeInput(typedAccessCode)
        if (expectedCode.length != 9 || candidateCode.length != 9) return false

        return MessageDigest.isEqual(
            expectedCode.toByteArray(Charsets.UTF_8),
            candidateCode.toByteArray(Charsets.UTF_8)
        )
    }

    fun verifyAdminCredentials(
        usuario: String,
        senha: String,
        confirmacao: String
    ): Boolean {
        val userHash = sha256Hex(usuario.trim())
        val passHash = sha256Hex(senha.trim())
        val confirmHash = sha256Hex(confirmacao.trim().lowercase(Locale.ROOT))

        val userOk = constantTimeEquals(userHash, ADMIN_USER_SHA256)
        val passOk = constantTimeEquals(passHash, ADMIN_PASS_SHA256)
        val confirmOk = constantTimeEquals(confirmHash, ADMIN_CONFIRM_SHA256)

        return userOk && passOk && confirmOk
    }

    fun sha256Hex(input: String): String {
        return sha256Bytes(input).joinToString("") { "%02x".format(it) }
    }

    private fun sha256Bytes(input: String): ByteArray {
        val digest = MessageDigest.getInstance("SHA-256")
        return digest.digest(input.toByteArray(Charsets.UTF_8))
    }

    private fun bytesToFormattedCode(bytes: ByteArray): String {
        val sb = StringBuilder(9)
        for (i in 0 until 8) {
            if (i == 4) sb.append('-')
            val index = bytes[i].toInt() and 0x1F
            sb.append(SAFE_ALPHABET[index])
        }
        return sb.toString()
    }

    private fun constantTimeEquals(a: String, b: String): Boolean {
        return MessageDigest.isEqual(
            a.toByteArray(Charsets.UTF_8),
            b.toByteArray(Charsets.UTF_8)
        )
    }
}
`,
  },
  {
    id: 'finance-models',
    path: 'app/src/main/java/com/gestaooffline/financeiro/data/FinanceModels.kt',
    name: 'FinanceModels.kt',
    group: 'Kotlin Core & Data',
    language: 'kotlin',
    summary:
      'Enums e data classes para cofres isolados (Empresa e Pessoal), tipos Entrada/Saída e categorias obrigatórias incluindo Fiado.',
    content: `package com.gestaooffline.financeiro.data

enum class VaultType(val label: String) {
    EMPRESA("Empresa"),
    PESSOAL("Pessoal")
}

enum class TransactionType(val label: String) {
    ENTRADA("Entrada"),
    SAIDA("Saída")
}

enum class TransactionCategory(val label: String, val isFiado: Boolean = false) {
    PIX("Pix"),
    DINHEIRO("Dinheiro"),
    CARTAO("Cartão"),
    FIADO("Fiado (A Receber)", isFiado = true),
    MERCADORIA("Mercadoria / Material"),
    CONTA_FIXA("Conta Fixa");

    companion object {
        fun fromNameOrDefault(raw: String): TransactionCategory {
            return entries.firstOrNull { it.name == raw || it.label == raw } ?: PIX
        }
    }
}

enum class EntryFilter(val label: String) {
    TODOS("Todos"),
    ENTRADAS("Entradas"),
    SAIDAS("Saídas"),
    FIADO("Fiado")
}

data class BackupRestoreStats(
    val empresaCount: Int,
    val pessoalCount: Int,
    val billsCount: Int,
    val goalsCount: Int
)

data class FinancialEntry(
    val id: String,
    val type: TransactionType,
    val amount: Double,
    val description: String,
    val category: TransactionCategory,
    val timestampMillis: Long,
    val isPaid: Boolean = true,
    val transferRefId: String? = null,
    val paidAtMillis: Long? = null
) {
    val isPendingFiado: Boolean
        get() = category.isFiado && !isPaid
}

data class VaultSummary(
    val totalEntradas: Double,
    val totalSaidas: Double,
    val saldoDisponivel: Double,
    val totalFiadoPendente: Double
) {
    companion object {
        fun fromEntries(entries: List<FinancialEntry>): VaultSummary {
            val entradas = entries
                .filter { it.type == TransactionType.ENTRADA && !it.isPendingFiado }
                .sumOf { it.amount }

            val saidas = entries
                .filter { it.type == TransactionType.SAIDA }
                .sumOf { it.amount }

            val fiadoPendente = entries
                .filter { it.isPendingFiado }
                .sumOf { it.amount }

            return VaultSummary(
                totalEntradas = entradas,
                totalSaidas = saidas,
                saldoDisponivel = entradas - saidas,
                totalFiadoPendente = fiadoPendente
            )
        }
    }
}

enum class BillCategory(val label: String) {
    MORADIA("Moradia"),
    TRANSPORTE("Transporte"),
    INVESTIMENTO("Investimento"),
    SERVICOS("Serviços"),
    OUTROS("Outros");

    companion object {
        fun fromNameOrDefault(raw: String): BillCategory {
            return entries.firstOrNull { it.name == raw || it.label == raw } ?: OUTROS
        }
    }
}

data class MonthlyBill(
    val id: String,
    val name: String,
    val amount: Double,
    val category: BillCategory,
    val isPaid: Boolean = false
)

enum class BudgetHealthStatus(val label: String) {
    SEM_RENDA("Defina sua renda"),
    SAUDAVEL("Saudável"),
    ATENCAO("Atenção"),
    APERTADO("Orçamento apertado")
}

data class MonthlyBudgetSummary(
    val monthlyIncome: Double,
    val totalBills: Double,
    val totalBillsPaid: Double,
    val committedPercent: Double,
    val freeAfterBills: Double,
    val healthStatus: BudgetHealthStatus,
    val emergencyCurrent: Double,
    val emergencyTargetMonths: Int,
    val emergencyTargetAmount: Double,
    val emergencyProgressPercent: Double,
    val suggestedMonthlyReserve: Double,
    val suggestedPercentOfIncome: Int,
    val suggestionReason: String,
    val estimatedMonthsToGoal: Int?
) {
    companion object {
        fun calculate(
            monthlyIncome: Double,
            bills: List<MonthlyBill>,
            emergencyCurrent: Double,
            emergencyTargetMonths: Int
        ): MonthlyBudgetSummary {
            val totalBills = bills.sumOf { it.amount }
            val totalBillsPaid = bills.filter { it.isPaid }.sumOf { it.amount }
            val committedPercent = if (monthlyIncome > 0.0) {
                (totalBills / monthlyIncome) * 100.0
            } else {
                0.0
            }
            val freeAfterBills = monthlyIncome - totalBills

            val healthStatus = when {
                monthlyIncome <= 0.0 -> BudgetHealthStatus.SEM_RENDA
                committedPercent <= 60.0 -> BudgetHealthStatus.SAUDAVEL
                committedPercent <= 85.0 -> BudgetHealthStatus.ATENCAO
                else -> BudgetHealthStatus.APERTADO
            }

            // Meta do fundo de emergência baseada nas contas essenciais (ou renda caso não haja contas ainda)
            val monthlyBaseForGoal = if (totalBills > 0.0) totalBills else monthlyIncome
            val safeMonths = emergencyTargetMonths.coerceAtLeast(1)
            val targetAmount = monthlyBaseForGoal * safeMonths
            val progressPercent = if (targetAmount > 0.0) {
                ((emergencyCurrent / targetAmount) * 100.0).coerceIn(0.0, 100.0)
            } else {
                0.0
            }

            // Sugestão inteligente de quanto do salário guardar para o fundo de emergência
            val (suggestedReserve, suggestedPct, reason) = when {
                monthlyIncome <= 0.0 -> Triple(
                    0.0,
                    0,
                    "Informe sua renda mensal para calcular quanto guardar todo mês."
                )
                freeAfterBills <= 0.0 -> Triple(
                    0.0,
                    0,
                    "Suas contas igualam ou superam a renda mensal. Revise despesas antes de guardar."
                )
                freeAfterBills >= monthlyIncome * 0.25 -> Triple(
                    monthlyIncome * 0.20,
                    20,
                    "Seu orçamento está confortável. Recomendado guardar 20% da renda."
                )
                freeAfterBills >= monthlyIncome * 0.15 -> Triple(
                    monthlyIncome * 0.15,
                    15,
                    "Boa margem após contas. Recomendado guardar 15% da renda."
                )
                freeAfterBills >= monthlyIncome * 0.10 -> Triple(
                    monthlyIncome * 0.10,
                    10,
                    "Margem moderada. Recomendado guardar 10% da renda."
                )
                else -> {
                    val safeHalf = freeAfterBills * 0.5
                    val pct = ((safeHalf / monthlyIncome) * 100.0).toInt().coerceAtLeast(1)
                    Triple(
                        safeHalf,
                        pct,
                        "Orçamento apertado. Comece guardando metade do saldo que sobra após as contas."
                    )
                }
            }

            val remainingGoal = (targetAmount - emergencyCurrent).coerceAtLeast(0.0)
            val monthsToGoal = if (remainingGoal > 0.0 && suggestedReserve > 0.0) {
                kotlin.math.ceil(remainingGoal / suggestedReserve).toInt()
            } else if (targetAmount > 0.0 && remainingGoal == 0.0) {
                0
            } else {
                null
            }

            return MonthlyBudgetSummary(
                monthlyIncome = monthlyIncome,
                totalBills = totalBills,
                totalBillsPaid = totalBillsPaid,
                committedPercent = committedPercent,
                freeAfterBills = freeAfterBills,
                healthStatus = healthStatus,
                emergencyCurrent = emergencyCurrent,
                emergencyTargetMonths = safeMonths,
                emergencyTargetAmount = targetAmount,
                emergencyProgressPercent = progressPercent,
                suggestedMonthlyReserve = suggestedReserve,
                suggestedPercentOfIncome = suggestedPct,
                suggestionReason = reason,
                estimatedMonthsToGoal = monthsToGoal
            )
        }
    }
}

data class SavingsGoal(
    val id: String,
    val title: String,
    val targetAmount: Double,
    val currentAmount: Double = 0.0,
    val desiredMonths: Int = 12,
    val lastUpdatedMillis: Long? = null
)

enum class GoalPlanStatus(val label: String) {
    CONCLUIDA("Meta alcançada"),
    CABENO_ORCAMENTO("Cabe na contabilidade mensal"),
    AJUSTE_SUGERIDO("Ajuste o fundo ou prazo"),
    ACIMA_DO_SALDO("Acima da sobra mensal")
}

data class GoalAccountingPlan(
    val goal: SavingsGoal,
    val remainingAmount: Double,
    val progressPercent: Double,
    val monthlyContribution: Double,
    val status: GoalPlanStatus,
    val suggestedMonths: Int?,
    val recommendation: String
) {
    companion object {
        fun analyze(
            goal: SavingsGoal,
            freeAfterBills: Double,
            freeAfterBillsAndEmergency: Double
        ): GoalAccountingPlan {
            val remaining = (goal.targetAmount - goal.currentAmount).coerceAtLeast(0.0)
            val progress = if (goal.targetAmount > 0.0) {
                ((goal.currentAmount / goal.targetAmount) * 100.0).coerceIn(0.0, 100.0)
            } else {
                0.0
            }
            val safeMonths = goal.desiredMonths.coerceAtLeast(1)

            if (remaining <= 0.0) {
                return GoalAccountingPlan(
                    goal = goal,
                    remainingAmount = 0.0,
                    progressPercent = 100.0,
                    monthlyContribution = 0.0,
                    status = GoalPlanStatus.CONCLUIDA,
                    suggestedMonths = 0,
                    recommendation = "Parabéns! Você atingiu 100% desta meta."
                )
            }

            val monthlyNeed = remaining / safeMonths

            return when {
                freeAfterBillsAndEmergency >= monthlyNeed && monthlyNeed > 0.0 -> GoalAccountingPlan(
                    goal = goal,
                    remainingAmount = remaining,
                    progressPercent = progress,
                    monthlyContribution = monthlyNeed,
                    status = GoalPlanStatus.CABENO_ORCAMENTO,
                    suggestedMonths = safeMonths,
                    recommendation = "Reserve \${com.gestaooffline.financeiro.util.FormatAndIntentUtils.formatCurrency(monthlyNeed)}/mês por \$safeMonths meses sem comprometer contas nem emergência."
                )

                freeAfterBills >= monthlyNeed && monthlyNeed > 0.0 -> {
                    val safeCapacity = freeAfterBillsAndEmergency.coerceAtLeast(freeAfterBills * 0.5)
                    val altMonths = kotlin.math.ceil(remaining / safeCapacity).toInt()
                    GoalAccountingPlan(
                        goal = goal,
                        remainingAmount = remaining,
                        progressPercent = progress,
                        monthlyContribution = monthlyNeed,
                        status = GoalPlanStatus.AJUSTE_SUGERIDO,
                        suggestedMonths = altMonths,
                        recommendation = "Cabe se reduzir o aporte da emergência temporariamente, ou estenda para ~\$altMonths meses."
                    )
                }

                freeAfterBills > 0.0 -> {
                    val capacity = freeAfterBillsAndEmergency.takeIf { it > 0.0 } ?: (freeAfterBills * 0.7)
                    val realisticMonths = kotlin.math.ceil(remaining / capacity).toInt()
                    GoalAccountingPlan(
                        goal = goal,
                        remainingAmount = remaining,
                        progressPercent = progress,
                        monthlyContribution = capacity,
                        status = GoalPlanStatus.ACIMA_DO_SALDO,
                        suggestedMonths = realisticMonths,
                        recommendation = "Sua sobra não cobre \${com.gestaooffline.financeiro.util.FormatAndIntentUtils.formatCurrency(monthlyNeed)}/mês. Programado \${com.gestaooffline.financeiro.util.FormatAndIntentUtils.formatCurrency(capacity)}/mês em ~\$realisticMonths meses."
                    )
                }

                else -> GoalAccountingPlan(
                    goal = goal,
                    remainingAmount = remaining,
                    progressPercent = progress,
                    monthlyContribution = 0.0,
                    status = GoalPlanStatus.ACIMA_DO_SALDO,
                    suggestedMonths = null,
                    recommendation = "Defina sua renda mensal ou reduza contas fixas para programar esta meta."
                )
            }
        }
    }
}
`,
  },
  {
    id: 'finance-repository',
    path: 'app/src/main/java/com/gestaooffline/financeiro/data/FinanceRepository.kt',
    name: 'FinanceRepository.kt',
    group: 'Kotlin Core & Data',
    language: 'kotlin',
    summary:
      'Persistência 100% offline com SharedPreferences + org.json: cofres isolados, licença verificada por hardware, edição, backup/restauração JSON e exportação CSV.',
    content: `package com.gestaooffline.financeiro.data

import android.content.Context
import com.gestaooffline.financeiro.core.SecurityManager
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

class FinanceRepository(context: Context) {

    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun isAppUnlocked(deviceCode: String): Boolean {
        val flag = prefs.getBoolean(KEY_APP_UNLOCKED, false)
        if (!flag) return false
        val savedLicense = prefs.getString(KEY_LICENSE_CODE, "").orEmpty()
        return if (savedLicense.isNotBlank()) {
            SecurityManager.validateAccessCode(deviceCode, savedLicense)
        } else {
            // Compatibilidade com instalações antigas já ativadas antes da gravação da chave
            true
        }
    }

    fun setAppUnlocked(unlocked: Boolean, licenseCode: String = "") {
        prefs.edit().apply {
            putBoolean(KEY_APP_UNLOCKED, unlocked)
            if (unlocked && licenseCode.isNotBlank()) {
                putString(KEY_LICENSE_CODE, licenseCode.trim())
            } else if (!unlocked) {
                remove(KEY_LICENSE_CODE)
            }
            // Gravação síncrona imediata para garantir ativação definitiva mesmo se o app for fechado logo em seguida
            commit()
        }
    }

    fun loadLastTabName(): String {
        return prefs.getString(KEY_LAST_TAB, "EMPRESA").orEmpty().ifBlank { "EMPRESA" }
    }

    fun saveLastTabName(tabName: String) {
        prefs.edit().putString(KEY_LAST_TAB, tabName).commit()
    }

    fun loadEntries(vault: VaultType): List<FinancialEntry> {
        val rawJson = prefs.getString(vaultKey(vault), "[]") ?: "[]"
        return parseEntriesJson(rawJson)
    }

    private fun parseEntriesJson(rawJson: String): List<FinancialEntry> {
        return try {
            val array = JSONArray(rawJson)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.optJSONObject(i) ?: continue
                    val type = runCatching {
                        TransactionType.valueOf(obj.optString("type", TransactionType.ENTRADA.name))
                    }.getOrDefault(TransactionType.ENTRADA)
                    val paidAt = if (obj.has("paidAtMillis") && !obj.isNull("paidAtMillis")) {
                        obj.optLong("paidAtMillis")
                    } else {
                        null
                    }

                    add(
                        FinancialEntry(
                            id = obj.optString("id", UUID.randomUUID().toString()),
                            type = type,
                            amount = obj.optDouble("amount", 0.0).coerceAtLeast(0.0),
                            description = obj.optString("description", ""),
                            category = TransactionCategory.fromNameOrDefault(
                                obj.optString("category", TransactionCategory.PIX.name)
                            ),
                            timestampMillis = obj.optLong("timestampMillis", System.currentTimeMillis()),
                            isPaid = obj.optBoolean("isPaid", true),
                            transferRefId = obj.optString("transferRefId", "").ifBlank { null },
                            paidAtMillis = paidAt
                        )
                    )
                }
            }.sortedByDescending { it.timestampMillis }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun addEntry(
        vault: VaultType,
        type: TransactionType,
        amount: Double,
        description: String,
        category: TransactionCategory
    ): List<FinancialEntry> {
        val isPendingFiado = category.isFiado && type == TransactionType.ENTRADA
        val newEntry = FinancialEntry(
            id = UUID.randomUUID().toString(),
            type = type,
            amount = amount,
            description = description.trim(),
            category = category,
            timestampMillis = System.currentTimeMillis(),
            isPaid = !isPendingFiado,
            paidAtMillis = null
        )
        val updated = listOf(newEntry) + loadEntries(vault)
        saveEntries(vault, updated)
        return updated
    }

    fun updateEntry(
        vault: VaultType,
        entryId: String,
        amount: Double,
        description: String,
        category: TransactionCategory
    ): List<FinancialEntry> {
        val updated = loadEntries(vault).map { entry ->
            if (entry.id == entryId) {
                val safeCategory = if (entry.type == TransactionType.SAIDA && category.isFiado) {
                    entry.category
                } else {
                    category
                }
                val keepPaidState = if (safeCategory.isFiado && entry.type == TransactionType.ENTRADA) {
                    entry.isPaid && entry.category.isFiado
                } else {
                    true
                }
                entry.copy(
                    amount = amount,
                    description = description.trim(),
                    category = safeCategory,
                    isPaid = keepPaidState,
                    paidAtMillis = if (keepPaidState) entry.paidAtMillis else null
                )
            } else {
                entry
            }
        }
        saveEntries(vault, updated)
        return updated
    }

    fun markFiadoAsReceived(vault: VaultType, entryId: String): List<FinancialEntry> {
        val now = System.currentTimeMillis()
        val updated = loadEntries(vault).map { entry ->
            if (entry.id == entryId && entry.isPendingFiado) {
                entry.copy(
                    isPaid = true,
                    type = TransactionType.ENTRADA,
                    paidAtMillis = now
                )
            } else {
                entry
            }
        }
        saveEntries(vault, updated)
        return updated
    }

    fun deleteEntry(vault: VaultType, entryId: String): List<FinancialEntry> {
        val updated = loadEntries(vault).filterNot { it.id == entryId }
        saveEntries(vault, updated)
        return updated
    }

    /**
     * Transfere lucro / pró-labore do cofre Empresa (Saída) para o cofre Pessoal (Entrada)
     * mantendo ambos os cofres 100% isolados em chaves JSON independentes.
     */
    fun transferProfitToPersonal(amount: Double, note: String): Pair<List<FinancialEntry>, List<FinancialEntry>> {
        val refId = UUID.randomUUID().toString().take(8)
        val now = System.currentTimeMillis()
        val label = note.trim().ifBlank { "Pró-labore / Lucro" }

        val empresaEntry = FinancialEntry(
            id = UUID.randomUUID().toString(),
            type = TransactionType.SAIDA,
            amount = amount,
            description = "Transferência p/ Pessoal · \$label",
            category = TransactionCategory.PIX,
            timestampMillis = now,
            isPaid = true,
            transferRefId = refId
        )

        val pessoalEntry = FinancialEntry(
            id = UUID.randomUUID().toString(),
            type = TransactionType.ENTRADA,
            amount = amount,
            description = "Recebido da Empresa · \$label",
            category = TransactionCategory.PIX,
            timestampMillis = now,
            isPaid = true,
            transferRefId = refId
        )

        val updatedEmpresa = listOf(empresaEntry) + loadEntries(VaultType.EMPRESA)
        val updatedPessoal = listOf(pessoalEntry) + loadEntries(VaultType.PESSOAL)

        saveEntries(VaultType.EMPRESA, updatedEmpresa)
        saveEntries(VaultType.PESSOAL, updatedPessoal)

        return updatedEmpresa to updatedPessoal
    }

    private fun entriesToJsonArray(entries: List<FinancialEntry>): JSONArray {
        val array = JSONArray()
        entries.forEach { entry ->
            val obj = JSONObject().apply {
                put("id", entry.id)
                put("type", entry.type.name)
                put("amount", entry.amount)
                put("description", entry.description)
                put("category", entry.category.name)
                put("timestampMillis", entry.timestampMillis)
                put("isPaid", entry.isPaid)
                entry.transferRefId?.let { put("transferRefId", it) }
                entry.paidAtMillis?.let { put("paidAtMillis", it) }
            }
            array.put(obj)
        }
        return array
    }

    private fun saveEntries(vault: VaultType, entries: List<FinancialEntry>) {
        prefs.edit().putString(vaultKey(vault), entriesToJsonArray(entries).toString()).commit()
    }

    // --- Perfil de usuário personalizável ---
    fun loadProfileName(): String {
        return prefs.getString(KEY_PROFILE_NAME, "")?.trim().orEmpty()
            .ifBlank { "Minha Contabilidade" }
    }

    fun saveProfileName(name: String) {
        val clean = name.trim().ifBlank { "Minha Contabilidade" }
        prefs.edit().putString(KEY_PROFILE_NAME, clean).commit()
    }

    // --- Renda mensal ---
    fun loadMonthlyIncome(): Double {
        val raw = prefs.getString(KEY_MONTHLY_INCOME, "0.0") ?: "0.0"
        return raw.toDoubleOrNull()?.coerceAtLeast(0.0) ?: 0.0
    }

    fun saveMonthlyIncome(amount: Double) {
        prefs.edit().putString(KEY_MONTHLY_INCOME, amount.coerceAtLeast(0.0).toString()).commit()
    }

    // --- Contas do mês ---
    fun loadMonthlyBills(): List<MonthlyBill> {
        val rawJson = prefs.getString(KEY_MONTHLY_BILLS, "[]") ?: "[]"
        return parseBillsJson(rawJson)
    }

    private fun parseBillsJson(rawJson: String): List<MonthlyBill> {
        return try {
            val array = JSONArray(rawJson)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.optJSONObject(i) ?: continue
                    add(
                        MonthlyBill(
                            id = obj.optString("id", UUID.randomUUID().toString()),
                            name = obj.optString("name", "Conta"),
                            amount = obj.optDouble("amount", 0.0).coerceAtLeast(0.0),
                            category = BillCategory.fromNameOrDefault(
                                obj.optString("category", BillCategory.OUTROS.name)
                            ),
                            isPaid = obj.optBoolean("isPaid", false)
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun addMonthlyBill(name: String, amount: Double, category: BillCategory): List<MonthlyBill> {
        val newBill = MonthlyBill(
            id = UUID.randomUUID().toString(),
            name = name.trim(),
            amount = amount,
            category = category,
            isPaid = false
        )
        val updated = listOf(newBill) + loadMonthlyBills()
        saveMonthlyBills(updated)
        return updated
    }

    fun toggleMonthlyBillPaid(billId: String): List<MonthlyBill> {
        val updated = loadMonthlyBills().map { bill ->
            if (bill.id == billId) bill.copy(isPaid = !bill.isPaid) else bill
        }
        saveMonthlyBills(updated)
        return updated
    }

    fun deleteMonthlyBill(billId: String): List<MonthlyBill> {
        val updated = loadMonthlyBills().filterNot { it.id == billId }
        saveMonthlyBills(updated)
        return updated
    }

    private fun billsToJsonArray(bills: List<MonthlyBill>): JSONArray {
        val array = JSONArray()
        bills.forEach { bill ->
            val obj = JSONObject().apply {
                put("id", bill.id)
                put("name", bill.name)
                put("amount", bill.amount)
                put("category", bill.category.name)
                put("isPaid", bill.isPaid)
            }
            array.put(obj)
        }
        return array
    }

    private fun saveMonthlyBills(bills: List<MonthlyBill>) {
        prefs.edit().putString(KEY_MONTHLY_BILLS, billsToJsonArray(bills).toString()).commit()
    }

    // --- Fundo de emergência ---
    fun loadEmergencyFundBalance(): Double {
        val raw = prefs.getString(KEY_EMERGENCY_BALANCE, "0.0") ?: "0.0"
        return raw.toDoubleOrNull()?.coerceAtLeast(0.0) ?: 0.0
    }

    fun adjustEmergencyFundBalance(delta: Double): Double {
        val updated = (loadEmergencyFundBalance() + delta).coerceAtLeast(0.0)
        prefs.edit().putString(KEY_EMERGENCY_BALANCE, updated.toString()).commit()
        return updated
    }

    fun loadEmergencyTargetMonths(): Int {
        return prefs.getInt(KEY_EMERGENCY_MONTHS, 6).coerceIn(3, 12)
    }

    fun saveEmergencyTargetMonths(months: Int): Int {
        val safe = months.coerceIn(3, 12)
        prefs.edit().putInt(KEY_EMERGENCY_MONTHS, safe).commit()
        return safe
    }

    // --- Metas financeiras (ex: viagem, carro, casa) ---
    fun loadGoals(): List<SavingsGoal> {
        val rawJson = prefs.getString(KEY_SAVINGS_GOALS, "[]") ?: "[]"
        return parseGoalsJson(rawJson)
    }

    private fun parseGoalsJson(rawJson: String): List<SavingsGoal> {
        return try {
            val array = JSONArray(rawJson)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.optJSONObject(i) ?: continue
                    val lastUpdated = if (obj.has("lastUpdatedMillis") && !obj.isNull("lastUpdatedMillis")) {
                        obj.optLong("lastUpdatedMillis")
                    } else {
                        null
                    }
                    add(
                        SavingsGoal(
                            id = obj.optString("id", UUID.randomUUID().toString()),
                            title = obj.optString("title", "Meta"),
                            targetAmount = obj.optDouble("targetAmount", 0.0).coerceAtLeast(0.0),
                            currentAmount = obj.optDouble("currentAmount", 0.0).coerceAtLeast(0.0),
                            desiredMonths = obj.optInt("desiredMonths", 12).coerceAtLeast(1),
                            lastUpdatedMillis = lastUpdated
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun addGoal(title: String, targetAmount: Double, desiredMonths: Int): List<SavingsGoal> {
        val newGoal = SavingsGoal(
            id = UUID.randomUUID().toString(),
            title = title.trim(),
            targetAmount = targetAmount,
            currentAmount = 0.0,
            desiredMonths = desiredMonths.coerceAtLeast(1),
            lastUpdatedMillis = null
        )
        val updated = listOf(newGoal) + loadGoals()
        saveGoals(updated)
        return updated
    }

    fun adjustGoalBalance(goalId: String, delta: Double): List<SavingsGoal> {
        val now = System.currentTimeMillis()
        val updated = loadGoals().map { goal ->
            if (goal.id == goalId) {
                goal.copy(
                    currentAmount = (goal.currentAmount + delta).coerceAtLeast(0.0),
                    lastUpdatedMillis = now
                )
            } else {
                goal
            }
        }
        saveGoals(updated)
        return updated
    }

    fun deleteGoal(goalId: String): List<SavingsGoal> {
        val updated = loadGoals().filterNot { it.id == goalId }
        saveGoals(updated)
        return updated
    }

    private fun goalsToJsonArray(goals: List<SavingsGoal>): JSONArray {
        val array = JSONArray()
        goals.forEach { goal ->
            val obj = JSONObject().apply {
                put("id", goal.id)
                put("title", goal.title)
                put("targetAmount", goal.targetAmount)
                put("currentAmount", goal.currentAmount)
                put("desiredMonths", goal.desiredMonths)
                goal.lastUpdatedMillis?.let { put("lastUpdatedMillis", it) }
            }
            array.put(obj)
        }
        return array
    }

    private fun saveGoals(goals: List<SavingsGoal>) {
        prefs.edit().putString(KEY_SAVINGS_GOALS, goalsToJsonArray(goals).toString()).commit()
    }

    // --- Backup e Restauração 100% offline (JSON) ---
    fun exportFullBackupJson(): String {
        val root = JSONObject().apply {
            put("app", "Minha Contabilidade")
            put("schemaVersion", 2)
            put("exportedAtMillis", System.currentTimeMillis())
            put("profileName", loadProfileName())
            put("monthlyIncome", loadMonthlyIncome())
            put("emergencyBalance", loadEmergencyFundBalance())
            put("emergencyTargetMonths", loadEmergencyTargetMonths())
            put("empresaEntries", entriesToJsonArray(loadEntries(VaultType.EMPRESA)))
            put("pessoalEntries", entriesToJsonArray(loadEntries(VaultType.PESSOAL)))
            put("monthlyBills", billsToJsonArray(loadMonthlyBills()))
            put("savingsGoals", goalsToJsonArray(loadGoals()))
        }
        return root.toString(2)
    }

    fun restoreFullBackupJson(rawJson: String): Result<BackupRestoreStats> {
        return runCatching {
            val root = JSONObject(rawJson)
            require(
                root.has("empresaEntries") ||
                    root.has("pessoalEntries") ||
                    root.has("monthlyBills") ||
                    root.has("savingsGoals")
            ) {
                "Arquivo JSON não é um backup válido do Minha Contabilidade."
            }

            val profileName = root.optString("profileName", loadProfileName()).trim()
                .ifBlank { "Minha Contabilidade" }
            val monthlyIncome = root.optDouble("monthlyIncome", 0.0).coerceAtLeast(0.0)
            val emergencyBalance = root.optDouble("emergencyBalance", 0.0).coerceAtLeast(0.0)
            val emergencyMonths = root.optInt("emergencyTargetMonths", 6).coerceIn(3, 12)

            val empresaList = parseEntriesJson(root.optJSONArray("empresaEntries")?.toString() ?: "[]")
            val pessoalList = parseEntriesJson(root.optJSONArray("pessoalEntries")?.toString() ?: "[]")
            val billsList = parseBillsJson(root.optJSONArray("monthlyBills")?.toString() ?: "[]")
            val goalsList = parseGoalsJson(root.optJSONArray("savingsGoals")?.toString() ?: "[]")

            prefs.edit().apply {
                putString(KEY_PROFILE_NAME, profileName)
                putString(KEY_MONTHLY_INCOME, monthlyIncome.toString())
                putString(KEY_EMERGENCY_BALANCE, emergencyBalance.toString())
                putInt(KEY_EMERGENCY_MONTHS, emergencyMonths)
                putString(KEY_ENTRIES_EMPRESA, entriesToJsonArray(empresaList).toString())
                putString(KEY_ENTRIES_PESSOAL, entriesToJsonArray(pessoalList).toString())
                putString(KEY_MONTHLY_BILLS, billsToJsonArray(billsList).toString())
                putString(KEY_SAVINGS_GOALS, goalsToJsonArray(goalsList).toString())
                commit()
            }

            BackupRestoreStats(
                empresaCount = empresaList.size,
                pessoalCount = pessoalList.size,
                billsCount = billsList.size,
                goalsCount = goalsList.size
            )
        }
    }

    // --- Exportação de planilha CSV compatível com Excel em Português ---
    fun exportVaultCsv(vault: VaultType): String {
        val entries = loadEntries(vault)
        val locale = Locale.Builder().setLanguage("pt").setRegion("BR").build()
        val sdf = SimpleDateFormat("dd/MM/yyyy HH:mm", locale)
        val sb = StringBuilder()
        // UTF-8 BOM garante acentuação correta ao abrir direto no Microsoft Excel
        sb.append('\\uFEFF')
        sb.appendLine("Data;Cofre;Tipo;Categoria;Descrição;Valor (R\\$);Status;Quitado em")

        entries.forEach { entry ->
            val data = sdf.format(Date(entry.timestampMillis))
            val tipo = entry.type.label
            val cat = escapeCsv(entry.category.label)
            val desc = escapeCsv(entry.description.ifBlank { entry.category.label })
            val valor = String.format(locale, "%.2f", entry.amount)
            val status = if (entry.isPendingFiado) "Pendente (Fiado)" else "Confirmado"
            val quitado = entry.paidAtMillis?.let { sdf.format(Date(it)) }.orEmpty()
            sb.appendLine("\$data;\${vault.label};\$tipo;\$cat;\$desc;\$valor;\$status;\$quitado")
        }
        return sb.toString()
    }

    private fun escapeCsv(value: String): String {
        val clean = value.replace("\\r", " ").replace("\\n", " ")
        return if (clean.contains(';') || clean.contains('"')) {
            "\\"" + clean.replace("\\"", "\\"\\"") + "\\""
        } else {
            clean
        }
    }

    private fun vaultKey(vault: VaultType): String {
        return when (vault) {
            VaultType.EMPRESA -> KEY_ENTRIES_EMPRESA
            VaultType.PESSOAL -> KEY_ENTRIES_PESSOAL
        }
    }

    companion object {
        private const val PREFS_NAME = "gestao_offline_prefs"
        private const val KEY_APP_UNLOCKED = "app_desbloqueado"
        private const val KEY_LICENSE_CODE = "licenca_validada_codigo"
        private const val KEY_LAST_TAB = "ultima_aba_ativa"
        private const val KEY_ENTRIES_EMPRESA = "lancamentos_empresa_json"
        private const val KEY_ENTRIES_PESSOAL = "lancamentos_pessoal_json"
        private const val KEY_PROFILE_NAME = "nome_perfil_usuario"
        private const val KEY_MONTHLY_INCOME = "renda_mensal_valor"
        private const val KEY_MONTHLY_BILLS = "contas_mensais_json"
        private const val KEY_EMERGENCY_BALANCE = "fundo_emergencia_atual"
        private const val KEY_EMERGENCY_MONTHS = "fundo_emergencia_meses_meta"
        private const val KEY_SAVINGS_GOALS = "metas_financeiras_json"
    }
}
`,
  },
  {
    id: 'utils',
    path: 'app/src/main/java/com/gestaooffline/financeiro/util/FormatAndIntentUtils.kt',
    name: 'FormatAndIntentUtils.kt',
    group: 'Kotlin Core & Data',
    language: 'kotlin',
    summary:
      'Formatação BRL thread-safe, parser brasileiro inteligente, leitura/escrita SAF (Backup JSON e CSV), comprovantes e extrato mensal no WhatsApp.',
    content: `package com.gestaooffline.financeiro.util

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import com.gestaooffline.financeiro.data.FinancialEntry
import com.gestaooffline.financeiro.data.TransactionType
import com.gestaooffline.financeiro.data.VaultSummary
import com.gestaooffline.financeiro.data.VaultType
import java.net.URLEncoder
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

object FormatAndIntentUtils {

    private const val SUPPORT_WHATSAPP_NUMBER = "5548998091948"
    private val ptBrLocale: Locale = Locale.Builder()
        .setLanguage("pt")
        .setRegion("BR")
        .build()

    private val monthNamesPtBr = arrayOf(
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    )

    fun formatCurrency(value: Double): String {
        return NumberFormat.getCurrencyInstance(ptBrLocale).format(value)
    }

    fun formatDecimalForField(value: Double): String {
        return String.format(ptBrLocale, "%.2f", value)
    }

    fun formatDateTime(timestampMillis: Long): String {
        return SimpleDateFormat("dd/MM/yyyy HH:mm", ptBrLocale).format(Date(timestampMillis))
    }

    fun formatShortDate(timestampMillis: Long): String {
        return SimpleDateFormat("dd/MM/yyyy", ptBrLocale).format(Date(timestampMillis))
    }

    fun formatMonthYear(year: Int, monthZeroBased: Int): String {
        val safeMonth = monthZeroBased.coerceIn(0, 11)
        return "\${monthNamesPtBr[safeMonth]} de \$year"
    }

    fun isSameMonth(timestampMillis: Long, year: Int, monthZeroBased: Int): Boolean {
        val cal = Calendar.getInstance().apply { timeInMillis = timestampMillis }
        return cal.get(Calendar.YEAR) == year && cal.get(Calendar.MONTH) == monthZeroBased
    }

    fun buildBackupFileName(): String {
        val stamp = SimpleDateFormat("yyyyMMdd-HHmm", Locale.US).format(Date())
        return "minha-contabilidade-backup-\$stamp.json"
    }

    fun buildCsvFileName(vault: VaultType): String {
        val stamp = SimpleDateFormat("yyyyMMdd", Locale.US).format(Date())
        val slug = if (vault == VaultType.EMPRESA) "empresa" else "pessoal"
        return "minha-contabilidade-\$slug-\$stamp.csv"
    }

    /**
     * Interpreta valores digitados no padrão brasileiro e internacional:
     * "1.500,50" -> 1500.5 | "1.500" -> 1500.0 | "150,5" -> 150.5 | "150.50" -> 150.5
     */
    fun parseDecimalInput(raw: String): Double? {
        val cleaned = raw
            .trim()
            .replace("R\$", "")
            .replace(" ", "")
            .let { text ->
                when {
                    text.contains(',') && text.contains('.') -> {
                        if (text.lastIndexOf(',') > text.lastIndexOf('.')) {
                            text.replace(".", "").replace(',', '.')
                        } else {
                            text.replace(",", "")
                        }
                    }
                    text.contains(',') -> text.replace(',', '.')
                    Regex("^\\\\d{1,3}(\\\\.\\\\d{3})+$").matches(text) -> text.replace(".", "")
                    else -> text
                }
            }
        return cleaned.toDoubleOrNull()?.takeIf { it > 0.0 && it.isFinite() }
    }

    fun writeTextToUri(context: Context, uri: Uri, content: String): Result<Unit> {
        return runCatching {
            val stream = context.contentResolver.openOutputStream(uri)
                ?: error("Não foi possível abrir o destino selecionado.")
            stream.bufferedWriter(Charsets.UTF_8).use { writer ->
                writer.write(content)
            }
        }
    }

    fun readTextFromUri(context: Context, uri: Uri): Result<String> {
        return runCatching {
            val stream = context.contentResolver.openInputStream(uri)
                ?: error("Não foi possível ler o arquivo selecionado.")
            stream.bufferedReader(Charsets.UTF_8).use { reader ->
                reader.readText()
            }
        }
    }

    /**
     * Abre o WhatsApp oficial com o texto exatamente no formato de duas linhas:
     * código aparelho cliente
     *
     * [CODIGO_DO_APARELHO]
     */
    fun sendActivationCodeOnWhatsApp(context: Context, deviceCode: String) {
        val message = "código aparelho cliente\\n\\n\$deviceCode"
        openWhatsAppUrl(context, phoneNumber = SUPPORT_WHATSAPP_NUMBER, message = message)
    }

    fun shareEntryOnWhatsApp(context: Context, vault: VaultType, entry: FinancialEntry) {
        val valorFmt = formatCurrency(entry.amount)
        val dataFmt = formatDateTime(entry.timestampMillis)
        val descricao = entry.description.ifBlank { entry.category.label }

        val message = if (entry.isPendingFiado) {
            """
            *Lembrete de Pagamento (Fiado)*
            Referente a: \$descricao
            Valor pendente: *\$valorFmt*
            Data: \$dataFmt
            Cofre: \${vault.label}

            Qualquer dúvida estou à disposição. Obrigado!
            """.trimIndent()
        } else {
            val tipoTexto = if (entry.type == TransactionType.ENTRADA) "Entrada" else "Saída"
            val quitacaoLinha = entry.paidAtMillis?.let {
                "\\nQuitado em: \${formatDateTime(it)}"
            }.orEmpty()
            """
            *Comprovante - \${vault.label}*
            Tipo: \$tipoTexto
            Descrição: \$descricao
            Categoria: \${entry.category.label}
            Valor: *\$valorFmt*
            Data: \$dataFmt\$quitacaoLinha
            """.trimIndent()
        }

        openWhatsAppUrl(context, phoneNumber = null, message = message)
    }

    fun shareMonthlySummaryOnWhatsApp(
        context: Context,
        profileName: String,
        vault: VaultType,
        periodLabel: String,
        summary: VaultSummary,
        entryCount: Int
    ) {
        val saldoTitulo = if (vault == VaultType.EMPRESA) "Caixa Livre" else "Saldo Disponível"
        val fiadoLinha = if (summary.totalFiadoPendente > 0.0) {
            "\\nFiado a receber: \${formatCurrency(summary.totalFiadoPendente)}"
        } else {
            ""
        }
        val message = """
        *\$profileName*
        Resumo \${vault.label} · \$periodLabel
        -------------------------
        Entradas: \${formatCurrency(summary.totalEntradas)}
        Saídas: \${formatCurrency(summary.totalSaidas)}
        *\$saldoTitulo: \${formatCurrency(summary.saldoDisponivel)}*\$fiadoLinha
        Lançamentos no período: \$entryCount
        """.trimIndent()

        openWhatsAppUrl(context, phoneNumber = null, message = message)
    }

    private fun openWhatsAppUrl(context: Context, phoneNumber: String?, message: String) {
        val encoded = URLEncoder.encode(message, Charsets.UTF_8.name()).replace("+", "%20")
        val url = if (phoneNumber.isNullOrBlank()) {
            "https://wa.me/?text=\$encoded"
        } else {
            "https://wa.me/\$phoneNumber?text=\$encoded"
        }

        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        try {
            context.startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(
                context,
                "Nenhum aplicativo compatível (WhatsApp ou navegador) encontrado.",
                Toast.LENGTH_LONG
            ).show()
        }
    }
}
`,
  },
  {
    id: 'theme-kt',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/theme/Theme.kt',
    name: 'Theme.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Paleta Material 3 Dark Theme de alto contraste com tokens semânticos para Empresa (Azul), Pessoal (Verde), Fiado (Amarelo) e Saída (Vermelho).',
    content: `package com.gestaooffline.financeiro.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object AppColors {
    val Background = Color(0xFF0B0F14)
    val Surface = Color(0xFF131922)
    val SurfaceElevated = Color(0xFF1B2430)
    val Border = Color(0xFF273241)

    val TextPrimary = Color(0xFFF0F4F8)
    val TextSecondary = Color(0xFF94A3B8)

    val EmpresaBlue = Color(0xFF3B82F6)
    val EmpresaBlueContainer = Color(0xFF142847)

    val PessoalGreen = Color(0xFF22C55E)
    val PessoalGreenContainer = Color(0xFF123221)

    val WhatsAppGreen = Color(0xFF16A34A)

    val SaidaRed = Color(0xFFEF4444)
    val SaidaRedContainer = Color(0xFF3B1519)

    val FiadoYellow = Color(0xFFFACC15)
    val FiadoYellowContainer = Color(0xFF3A300F)
}

private val DarkPalette = darkColorScheme(
    primary = AppColors.EmpresaBlue,
    onPrimary = Color.White,
    primaryContainer = AppColors.EmpresaBlueContainer,
    onPrimaryContainer = Color(0xFFBFDBFE),
    secondary = AppColors.PessoalGreen,
    onSecondary = Color(0xFF052E16),
    secondaryContainer = AppColors.PessoalGreenContainer,
    onSecondaryContainer = Color(0xFFBBF7D0),
    background = AppColors.Background,
    onBackground = AppColors.TextPrimary,
    surface = AppColors.Surface,
    onSurface = AppColors.TextPrimary,
    surfaceVariant = AppColors.SurfaceElevated,
    onSurfaceVariant = AppColors.TextSecondary,
    outline = AppColors.Border,
    error = AppColors.SaidaRed,
    onError = Color.White
)

private val AppTypography = Typography(
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        color = AppColors.TextPrimary
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        color = AppColors.TextPrimary
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        color = AppColors.TextPrimary
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        color = AppColors.TextPrimary
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = AppColors.TextSecondary
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 20.sp
    )
)

@Composable
fun GestaoOfflineTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkPalette,
        typography = AppTypography,
        content = content
    )
}
`,
  },
  {
    id: 'activation-screen',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/screens/ActivationScreen.kt',
    name: 'ActivationScreen.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Tela inicial de ativação offline: exibe código XXXX-XXXX, botão verde do WhatsApp, campo de desbloqueio e gatilho oculto de 5 cliques em <2s.',
    content: `package com.gestaooffline.financeiro.ui.screens

import android.os.SystemClock
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.LockOpen
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gestaooffline.financeiro.core.SecurityManager
import com.gestaooffline.financeiro.ui.theme.AppColors
import com.gestaooffline.financeiro.util.FormatAndIntentUtils

@Composable
fun ActivationScreen(
    deviceCode: String,
    onUnlocked: (String) -> Unit,
    onOpenAdminLogin: () -> Unit
) {
    val context = LocalContext.current
    var accessCodeInput by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val windowSpec = com.gestaooffline.financeiro.ui.theme.LocalAppWindowSpec.current

    // Armazena instantes dos últimos cliques no título para detectar 5 toques em menos de 2s
    val titleTapTimestamps = remember { mutableStateListOf<Long>() }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(AppColors.Background)
            .safeDrawingPadding(),
        contentAlignment = Alignment.Center
    ) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .let { mod ->
                if (windowSpec.maxContentWidth != androidx.compose.ui.unit.Dp.Unspecified) {
                    mod.widthIn(max = windowSpec.maxContentWidth)
                } else {
                    mod
                }
            }
            .verticalScroll(rememberScrollState())
            .padding(horizontal = windowSpec.horizontalPadding, vertical = windowSpec.verticalPadding),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Icon(
            imageVector = Icons.Rounded.Lock,
            contentDescription = "Aplicativo bloqueado",
            tint = AppColors.EmpresaBlue,
            modifier = Modifier.size(48.dp)
        )

        Spacer(modifier = Modifier.height(16.dp))

        // Título com gatilho oculto: 5 cliques rápidos (< 2000 ms) abrem o Login Admin
        Text(
            text = "Ativação Necessária",
            style = MaterialTheme.typography.headlineMedium,
            textAlign = TextAlign.Center,
            modifier = Modifier.clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null
            ) {
                val now = SystemClock.elapsedRealtime()
                titleTapTimestamps.removeAll { now - it > 2000L }
                titleTapTimestamps.add(now)
                if (titleTapTimestamps.size >= 5) {
                    titleTapTimestamps.clear()
                    onOpenAdminLogin()
                }
            }
        )

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = "Ativação única: após liberar este aparelho, seus dados ficam salvos e você entra direto no app sem digitar o código novamente.",
            style = MaterialTheme.typography.bodyMedium,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(24.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
            border = BorderStroke(1.dp, AppColors.Border)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 24.dp, horizontal = 20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Código deste aparelho",
                    style = MaterialTheme.typography.bodyMedium
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = deviceCode,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.Bold,
                    fontSize = windowSpec.codeFontSize,
                    letterSpacing = if (windowSpec.isSmallPhone) 1.5.sp else 3.sp,
                    color = AppColors.TextPrimary,
                    maxLines = 1
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                FormatAndIntentUtils.sendActivationCodeOnWhatsApp(context, deviceCode)
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = AppColors.WhatsAppGreen,
                contentColor = Color.White
            )
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Rounded.Send,
                contentDescription = null,
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = "Enviar Código no WhatsApp",
                style = MaterialTheme.typography.labelLarge
            )
        }

        Spacer(modifier = Modifier.height(28.dp))

        OutlinedTextField(
            value = accessCodeInput,
            onValueChange = { typed ->
                accessCodeInput = typed
                errorMessage = null
            },
            label = { Text("Cole seu código de acesso") },
            placeholder = { Text("XXXX-XXXX") },
            singleLine = true,
            isError = errorMessage != null,
            textStyle = MaterialTheme.typography.titleMedium.copy(
                fontFamily = FontFamily.Monospace,
                letterSpacing = 2.sp
            ),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = AppColors.EmpresaBlue,
                unfocusedBorderColor = AppColors.Border,
                focusedContainerColor = AppColors.Surface,
                unfocusedContainerColor = AppColors.Surface,
                focusedTextColor = AppColors.TextPrimary,
                unfocusedTextColor = AppColors.TextPrimary
            ),
            modifier = Modifier.fillMaxWidth()
        )

        if (errorMessage != null) {
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = errorMessage.orEmpty(),
                color = AppColors.SaidaRed,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.fillMaxWidth()
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                val isValid = SecurityManager.validateAccessCode(
                    deviceCode = deviceCode,
                    typedAccessCode = accessCodeInput
                )
                if (isValid) {
                    errorMessage = null
                    onUnlocked(SecurityManager.sanitizeDeviceCodeInput(accessCodeInput))
                } else {
                    errorMessage = "Código de acesso inválido para este aparelho."
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = AppColors.EmpresaBlue,
                contentColor = Color.White
            )
        ) {
            Icon(
                imageVector = Icons.Rounded.LockOpen,
                contentDescription = null,
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = "Desbloquear Aplicativo",
                style = MaterialTheme.typography.labelLarge
            )
        }

        Spacer(modifier = Modifier.height(28.dp))

        // Acesso discreto ao painel administrativo (também acessível por 5 toques rápidos no título)
        TextButton(
            onClick = onOpenAdminLogin
        ) {
            Text(
                text = "Administrador",
                fontSize = 12.sp,
                color = AppColors.TextSecondary.copy(alpha = 0.65f)
            )
        }
    }
    }
}
`,
  },
  {
    id: 'admin-screens',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/screens/AdminScreens.kt',
    name: 'AdminScreens.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Login de Administrador oculto (3 campos validados por SHA-256) e Gerador de Licença com sanitização automática e cópia via LocalClipboardManager.',
    content: `package com.gestaooffline.financeiro.ui.screens

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.AdminPanelSettings
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Key
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material.icons.rounded.AccountBalanceWallet
import androidx.compose.material.icons.rounded.VerifiedUser
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gestaooffline.financeiro.core.SecurityManager
import com.gestaooffline.financeiro.ui.theme.AppColors

@Composable
fun AdminLoginScreen(
    onAuthenticated: () -> Unit,
    onBack: () -> Unit
) {
    var usuario by remember { mutableStateOf("") }
    var senha by remember { mutableStateOf("") }
    var confirmacao by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AppColors.Background)
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        verticalArrangement = Arrangement.Top
    ) {
        IconButton(onClick = onBack) {
            Icon(
                imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                contentDescription = "Voltar",
                tint = AppColors.TextPrimary
            )
        }

        Spacer(modifier = Modifier.height(12.dp))

        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
                imageVector = Icons.Rounded.AdminPanelSettings,
                contentDescription = null,
                tint = AppColors.FiadoYellow,
                modifier = Modifier.size(30.dp)
            )
            Spacer(modifier = Modifier.width(12.dp))
            Text(
                text = "Acesso Administrativo",
                style = MaterialTheme.typography.headlineMedium
            )
        }

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = "As três credenciais são validadas exclusivamente via hash SHA-256 offline.",
            style = MaterialTheme.typography.bodyMedium
        )

        Spacer(modifier = Modifier.height(24.dp))

        OutlinedTextField(
            value = usuario,
            onValueChange = {
                usuario = it
                errorMessage = null
            },
            label = { Text("Usuário") },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(14.dp))

        OutlinedTextField(
            value = senha,
            onValueChange = {
                senha = it
                errorMessage = null
            },
            label = { Text("Senha") },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
            trailingIcon = {
                IconButton(onClick = { showPassword = !showPassword }) {
                    Icon(
                        imageVector = if (showPassword) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                        contentDescription = "Mostrar ou ocultar senha"
                    )
                }
            },
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(14.dp))

        OutlinedTextField(
            value = confirmacao,
            onValueChange = {
                confirmacao = it
                errorMessage = null
            },
            label = { Text("Confirmação") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        if (errorMessage != null) {
            Spacer(modifier = Modifier.height(12.dp))
            Text(
                text = errorMessage.orEmpty(),
                color = AppColors.SaidaRed,
                style = MaterialTheme.typography.bodyMedium
            )
        }

        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = {
                val ok = SecurityManager.verifyAdminCredentials(
                    usuario = usuario,
                    senha = senha,
                    confirmacao = confirmacao
                )
                if (ok) {
                    onAuthenticated()
                } else {
                    errorMessage = "Credenciais inválidas."
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = AppColors.EmpresaBlue,
                contentColor = Color.White
            )
        ) {
            Text(text = "Entrar no Painel", style = MaterialTheme.typography.labelLarge)
        }
    }
}

@Composable
fun AdminLicenseGeneratorScreen(
    currentDeviceCode: String,
    onBackToActivation: () -> Unit,
    onUseAsRegularUser: () -> Unit,
    onActivateThisDevice: (String) -> Unit
) {
    val context = LocalContext.current
    val clipboardManager = LocalClipboardManager.current

    var rawClientMessage by remember { mutableStateOf("") }
    var sanitizedDeviceCode by remember { mutableStateOf("") }
    var generatedLicense by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AppColors.Background)
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(24.dp)
    ) {
        IconButton(onClick = onBackToActivation) {
            Icon(
                imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                contentDescription = "Voltar para ativação",
                tint = AppColors.TextPrimary
            )
        }

        Spacer(modifier = Modifier.height(12.dp))

        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
                imageVector = Icons.Rounded.Key,
                contentDescription = null,
                tint = AppColors.PessoalGreen,
                modifier = Modifier.size(28.dp)
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = "Gerador de Licença",
                style = MaterialTheme.typography.headlineMedium
            )
        }

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = "Cole apenas o código ou a mensagem completa recebida no WhatsApp. O sistema remove automaticamente o texto extra.",
            style = MaterialTheme.typography.bodyMedium
        )

        Spacer(modifier = Modifier.height(20.dp))

        OutlinedTextField(
            value = rawClientMessage,
            onValueChange = { input ->
                rawClientMessage = input
                sanitizedDeviceCode = SecurityManager.sanitizeDeviceCodeInput(input)
                generatedLicense = ""
                errorMessage = null
            },
            label = { Text("Código enviado pelo cliente") },
            placeholder = { Text("Cole a mensagem do WhatsApp ou XXXX-XXXX") },
            minLines = 3,
            maxLines = 5,
            modifier = Modifier.fillMaxWidth()
        )

        if (sanitizedDeviceCode.isNotEmpty()) {
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Código sanitizado: \$sanitizedDeviceCode",
                fontFamily = FontFamily.Monospace,
                color = AppColors.EmpresaBlue,
                style = MaterialTheme.typography.bodyMedium
            )
        }

        if (errorMessage != null) {
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = errorMessage.orEmpty(),
                color = AppColors.SaidaRed,
                style = MaterialTheme.typography.bodyMedium
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                val cleaned = SecurityManager.sanitizeDeviceCodeInput(rawClientMessage)
                sanitizedDeviceCode = cleaned
                val license = SecurityManager.generateLicenseCode(cleaned)
                if (license.isNotEmpty()) {
                    generatedLicense = license
                    errorMessage = null
                } else {
                    generatedLicense = ""
                    errorMessage = "Informe um código válido com 8 caracteres (XXXX-XXXX)."
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = AppColors.EmpresaBlue,
                contentColor = Color.White
            )
        ) {
            Text(
                text = "Gerar Código de Acesso",
                style = MaterialTheme.typography.labelLarge
            )
        }

        if (generatedLicense.isNotEmpty()) {
            Spacer(modifier = Modifier.height(24.dp))

            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = AppColors.PessoalGreenContainer),
                border = BorderStroke(1.dp, AppColors.PessoalGreen.copy(alpha = 0.5f))
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Código de acesso liberado",
                        style = MaterialTheme.typography.bodyMedium,
                        color = AppColors.TextPrimary
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = generatedLicense,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        fontSize = 32.sp,
                        letterSpacing = 3.sp,
                        color = AppColors.PessoalGreen
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    OutlinedButton(
                        onClick = {
                            clipboardManager.setText(AnnotatedString(generatedLicense))
                            Toast.makeText(
                                context,
                                "Código copiado: \$generatedLicense",
                                Toast.LENGTH_SHORT
                            ).show()
                        },
                        border = BorderStroke(1.dp, AppColors.PessoalGreen),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.ContentCopy,
                            contentDescription = null,
                            tint = AppColors.PessoalGreen,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Copiar Apenas o Código",
                            color = AppColors.PessoalGreen,
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(28.dp))
        HorizontalDivider(color = AppColors.Border)
        Spacer(modifier = Modifier.height(20.dp))

        // Exclusivo dentro do painel administrativo autenticado (impede burlar ativação pela tela de login)
        Text(
            text = "Uso Próprio do Administrador",
            style = MaterialTheme.typography.titleMedium,
            color = AppColors.TextPrimary
        )
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = "Use o aplicativo normalmente nesta sessão autenticada ou ative oficialmente este aparelho com a licença HMAC legítima.",
            style = MaterialTheme.typography.bodyMedium
        )

        Spacer(modifier = Modifier.height(14.dp))

        Button(
            onClick = onUseAsRegularUser,
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = AppColors.PessoalGreen,
                contentColor = Color(0xFF052E16)
            )
        ) {
            Icon(
                imageVector = Icons.Rounded.AccountBalanceWallet,
                contentDescription = null,
                modifier = Modifier.size(19.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Usar APK como Usuário Comum",
                fontWeight = FontWeight.Bold
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        OutlinedButton(
            onClick = {
                val ownLicense = SecurityManager.generateLicenseCode(currentDeviceCode)
                if (ownLicense.isNotEmpty()) {
                    Toast.makeText(
                        context,
                        "Aparelho ativado oficialmente com a chave \$ownLicense",
                        Toast.LENGTH_LONG
                    ).show()
                    onActivateThisDevice(ownLicense)
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
            shape = RoundedCornerShape(14.dp),
            border = BorderStroke(1.dp, AppColors.EmpresaBlue)
        ) {
            Icon(
                imageVector = Icons.Rounded.VerifiedUser,
                contentDescription = null,
                tint = AppColors.EmpresaBlue,
                modifier = Modifier.size(18.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Ativar Este Aparelho Permanentemente",
                color = AppColors.EmpresaBlue,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}
`,
  },
  {
    id: 'finance-dashboard',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/screens/FinanceDashboardScreen.kt',
    name: 'FinanceDashboardScreen.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Tela principal profissional com navegação mensal, busca e filtros em tempo real, edição de lançamentos, backup/restauração JSON, CSV para Excel, extrato no WhatsApp e cabeçalho limpo sem dados de debug.',
    content: `package com.gestaooffline.financeiro.ui.screens

import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.AccountBalanceWallet
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Business
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ChevronLeft
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.SwapHoriz
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.TabRowDefaults
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gestaooffline.financeiro.data.EntryFilter
import com.gestaooffline.financeiro.data.FinanceRepository
import com.gestaooffline.financeiro.data.FinancialEntry
import com.gestaooffline.financeiro.data.MonthlyBudgetSummary
import com.gestaooffline.financeiro.data.TransactionType
import com.gestaooffline.financeiro.data.VaultSummary
import com.gestaooffline.financeiro.data.VaultType
import com.gestaooffline.financeiro.ui.components.ProfileNameDialog
import com.gestaooffline.financeiro.ui.components.SettingsAndBackupDialog
import com.gestaooffline.financeiro.ui.components.TransactionEntryDialog
import com.gestaooffline.financeiro.ui.components.TransferProfitDialog
import com.gestaooffline.financeiro.ui.theme.AppColors
import com.gestaooffline.financeiro.ui.theme.LocalAppWindowSpec
import com.gestaooffline.financeiro.util.FormatAndIntentUtils
import java.util.Calendar

private enum class DashboardTab(val label: String) {
    EMPRESA("Empresa"),
    PESSOAL("Pessoal"),
    ORCAMENTO("Orçamento")
}

@Composable
fun FinanceDashboardScreen(
    repository: FinanceRepository,
    deviceCode: String,
    onOpenAdminPanel: (() -> Unit)? = null
) {
    val context = LocalContext.current
    val initialCal = remember { Calendar.getInstance() }

    var profileName by remember { mutableStateOf(repository.loadProfileName()) }
    var showProfileDialog by remember { mutableStateOf(false) }
    var showSettingsDialog by remember { mutableStateOf(false) }

    var selectedTab by remember {
        mutableStateOf(
            runCatching { DashboardTab.valueOf(repository.loadLastTabName()) }
                .getOrDefault(DashboardTab.EMPRESA)
        )
    }
    var empresaEntries by remember { mutableStateOf(repository.loadEntries(VaultType.EMPRESA)) }
    var pessoalEntries by remember { mutableStateOf(repository.loadEntries(VaultType.PESSOAL)) }

    var monthlyIncome by remember { mutableStateOf(repository.loadMonthlyIncome()) }
    var monthlyBills by remember { mutableStateOf(repository.loadMonthlyBills()) }
    var emergencyBalance by remember { mutableStateOf(repository.loadEmergencyFundBalance()) }
    var emergencyTargetMonths by remember { mutableIntStateOf(repository.loadEmergencyTargetMonths()) }
    var savingsGoals by remember { mutableStateOf(repository.loadGoals()) }

    // Navegação mensal + busca e filtros em tempo real
    var filterByMonth by remember { mutableStateOf(true) }
    var selectedYear by remember { mutableIntStateOf(initialCal.get(Calendar.YEAR)) }
    var selectedMonth by remember { mutableIntStateOf(initialCal.get(Calendar.MONTH)) }
    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf(EntryFilter.TODOS) }

    var dialogTransactionType by remember { mutableStateOf<TransactionType?>(null) }
    var entryBeingEdited by remember { mutableStateOf<FinancialEntry?>(null) }
    var showTransferDialog by remember { mutableStateOf(false) }
    var entryPendingDelete by remember { mutableStateOf<FinancialEntry?>(null) }

    val selectedVault = if (selectedTab == DashboardTab.EMPRESA) VaultType.EMPRESA else VaultType.PESSOAL
    val allVaultEntries = if (selectedVault == VaultType.EMPRESA) empresaEntries else pessoalEntries

    val periodLabel = if (filterByMonth) {
        FormatAndIntentUtils.formatMonthYear(selectedYear, selectedMonth)
    } else {
        "Todo o período"
    }

    val periodEntries = remember(allVaultEntries, filterByMonth, selectedYear, selectedMonth) {
        if (!filterByMonth) {
            allVaultEntries
        } else {
            allVaultEntries.filter {
                FormatAndIntentUtils.isSameMonth(it.timestampMillis, selectedYear, selectedMonth)
            }
        }
    }

    val filteredEntries = remember(periodEntries, searchQuery, selectedFilter) {
        val q = searchQuery.trim().lowercase()
        periodEntries.filter { entry ->
            val matchesFilter = when (selectedFilter) {
                EntryFilter.TODOS -> true
                EntryFilter.ENTRADAS -> entry.type == TransactionType.ENTRADA && !entry.isPendingFiado
                EntryFilter.SAIDAS -> entry.type == TransactionType.SAIDA
                EntryFilter.FIADO -> entry.isPendingFiado
            }
            val matchesSearch = q.isEmpty() ||
                entry.description.lowercase().contains(q) ||
                entry.category.label.lowercase().contains(q)
            matchesFilter && matchesSearch
        }
    }

    val periodSummary = remember(periodEntries) { VaultSummary.fromEntries(periodEntries) }
    val allTimeSummary = remember(allVaultEntries) { VaultSummary.fromEntries(allVaultEntries) }

    val budgetSummary = remember(monthlyIncome, monthlyBills, emergencyBalance, emergencyTargetMonths) {
        MonthlyBudgetSummary.calculate(
            monthlyIncome = monthlyIncome,
            bills = monthlyBills,
            emergencyCurrent = emergencyBalance,
            emergencyTargetMonths = emergencyTargetMonths
        )
    }

    // Launchers nativos SAF (Backup JSON, Restauração JSON e Exportação CSV sem precisar de permissão extra)
    val exportBackupLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("application/json")
    ) { uri ->
        if (uri != null) {
            val json = repository.exportFullBackupJson()
            FormatAndIntentUtils.writeTextToUri(context, uri, json)
                .onSuccess {
                    Toast.makeText(context, "Backup salvo com sucesso!", Toast.LENGTH_LONG).show()
                }
                .onFailure {
                    Toast.makeText(context, "Falha ao salvar o arquivo de backup.", Toast.LENGTH_LONG).show()
                }
        }
    }

    val restoreBackupLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) {
            FormatAndIntentUtils.readTextFromUri(context, uri)
                .onSuccess { rawJson ->
                    repository.restoreFullBackupJson(rawJson)
                        .onSuccess { stats ->
                            profileName = repository.loadProfileName()
                            empresaEntries = repository.loadEntries(VaultType.EMPRESA)
                            pessoalEntries = repository.loadEntries(VaultType.PESSOAL)
                            monthlyIncome = repository.loadMonthlyIncome()
                            monthlyBills = repository.loadMonthlyBills()
                            emergencyBalance = repository.loadEmergencyFundBalance()
                            emergencyTargetMonths = repository.loadEmergencyTargetMonths()
                            savingsGoals = repository.loadGoals()
                            Toast.makeText(
                                context,
                                "Backup restaurado: \${stats.empresaCount + stats.pessoalCount} lançamentos, \${stats.billsCount} contas e \${stats.goalsCount} metas.",
                                Toast.LENGTH_LONG
                            ).show()
                        }
                        .onFailure { err ->
                            Toast.makeText(
                                context,
                                err.message ?: "Backup inválido ou corrompido.",
                                Toast.LENGTH_LONG
                            ).show()
                        }
                }
                .onFailure {
                    Toast.makeText(context, "Não foi possível ler o arquivo selecionado.", Toast.LENGTH_LONG).show()
                }
        }
    }

    val exportCsvLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("text/csv")
    ) { uri ->
        if (uri != null) {
            val csv = repository.exportVaultCsv(selectedVault)
            FormatAndIntentUtils.writeTextToUri(context, uri, csv)
                .onSuccess {
                    Toast.makeText(
                        context,
                        "Planilha CSV (\${selectedVault.label}) exportada!",
                        Toast.LENGTH_LONG
                    ).show()
                }
                .onFailure {
                    Toast.makeText(context, "Falha ao exportar planilha CSV.", Toast.LENGTH_LONG).show()
                }
        }
    }

    val accentColor = when (selectedTab) {
        DashboardTab.EMPRESA -> AppColors.EmpresaBlue
        DashboardTab.PESSOAL -> AppColors.PessoalGreen
        DashboardTab.ORCAMENTO -> AppColors.FiadoYellow
    }
    val accentContainer = when (selectedTab) {
        DashboardTab.EMPRESA -> AppColors.EmpresaBlueContainer
        DashboardTab.PESSOAL -> AppColors.PessoalGreenContainer
        DashboardTab.ORCAMENTO -> AppColors.FiadoYellowContainer
    }

    val windowSpec = LocalAppWindowSpec.current
    val subtitleText = when (selectedTab) {
        DashboardTab.EMPRESA -> "Empresa · \$periodLabel"
        DashboardTab.PESSOAL -> "Pessoal · \$periodLabel"
        DashboardTab.ORCAMENTO -> "Renda, contas, reserva e metas"
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AppColors.Background)
            .safeDrawingPadding(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Cabeçalho profissional limpo (sem dados técnicos de tela)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = windowSpec.horizontalPadding, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = profileName,
                    style = MaterialTheme.typography.titleLarge,
                    fontSize = if (windowSpec.isSmallPhone) 17.sp else 20.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = subtitleText,
                    fontSize = 12.sp,
                    color = AppColors.TextSecondary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { showSettingsDialog = true }) {
                    Icon(
                        imageVector = Icons.Rounded.Settings,
                        contentDescription = "Configurações e backup",
                        tint = AppColors.TextSecondary
                    )
                }
            }
        }

        // Abas: Empresa (Azul), Pessoal (Verde) e Orçamento (Amarelo)
        TabRow(
            selectedTabIndex = selectedTab.ordinal,
            containerColor = AppColors.Surface,
            contentColor = accentColor,
            indicator = { tabPositions ->
                TabRowDefaults.SecondaryIndicator(
                    modifier = Modifier.tabIndicatorOffset(tabPositions[selectedTab.ordinal]),
                    height = 3.dp,
                    color = accentColor
                )
            }
        ) {
            DashboardTab.entries.forEach { tab ->
                val isSelected = selectedTab == tab
                val tabColor = when (tab) {
                    DashboardTab.EMPRESA -> AppColors.EmpresaBlue
                    DashboardTab.PESSOAL -> AppColors.PessoalGreen
                    DashboardTab.ORCAMENTO -> AppColors.FiadoYellow
                }
                Tab(
                    selected = isSelected,
                    onClick = {
                        selectedTab = tab
                        repository.saveLastTabName(tab.name)
                    },
                    selectedContentColor = tabColor,
                    unselectedContentColor = AppColors.TextSecondary,
                    text = {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = when (tab) {
                                    DashboardTab.EMPRESA -> Icons.Rounded.Business
                                    DashboardTab.PESSOAL -> Icons.Rounded.Person
                                    DashboardTab.ORCAMENTO -> Icons.Rounded.AccountBalanceWallet
                                },
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(5.dp))
                            Text(
                                text = tab.label,
                                fontSize = windowSpec.tabFontSize,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                            )
                        }
                    }
                )
            }
        }

        if (selectedTab == DashboardTab.ORCAMENTO) {
            MonthlyBudgetContent(
                budgetSummary = budgetSummary,
                bills = monthlyBills,
                goals = savingsGoals,
                onSaveIncome = { newIncome ->
                    repository.saveMonthlyIncome(newIncome)
                    monthlyIncome = newIncome
                },
                onAddBill = { name, amount, category ->
                    monthlyBills = repository.addMonthlyBill(name, amount, category)
                },
                onToggleBillPaid = { billId ->
                    monthlyBills = repository.toggleMonthlyBillPaid(billId)
                },
                onDeleteBill = { billId ->
                    monthlyBills = repository.deleteMonthlyBill(billId)
                },
                onAdjustEmergencyFund = { delta ->
                    emergencyBalance = repository.adjustEmergencyFundBalance(delta)
                },
                onChangeTargetMonths = { months ->
                    emergencyTargetMonths = repository.saveEmergencyTargetMonths(months)
                },
                onAddGoal = { title, target, months ->
                    savingsGoals = repository.addGoal(title, target, months)
                },
                onAdjustGoalBalance = { goalId, delta ->
                    savingsGoals = repository.adjustGoalBalance(goalId, delta)
                },
                onDeleteGoal = { goalId ->
                    savingsGoals = repository.deleteGoal(goalId)
                }
            )
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .let { mod ->
                        if (windowSpec.maxContentWidth != Dp.Unspecified) {
                            mod.widthIn(max = windowSpec.maxContentWidth)
                        } else {
                            mod
                        }
                    },
                contentPadding = PaddingValues(
                    horizontal = windowSpec.horizontalPadding,
                    vertical = 14.dp
                ),
                verticalArrangement = Arrangement.spacedBy(windowSpec.sectionSpacing)
            ) {
                // Seletor mensal profissional (< Dezembro de 2026 > · Ver tudo)
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            IconButton(
                                onClick = {
                                    filterByMonth = true
                                    if (selectedMonth == 0) {
                                        selectedMonth = 11
                                        selectedYear -= 1
                                    } else {
                                        selectedMonth -= 1
                                    }
                                },
                                modifier = Modifier.size(36.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.ChevronLeft,
                                    contentDescription = "Mês anterior",
                                    tint = AppColors.TextPrimary
                                )
                            }
                            Text(
                                text = periodLabel,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = if (windowSpec.isSmallPhone) 13.sp else 14.sp,
                                color = AppColors.TextPrimary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            IconButton(
                                onClick = {
                                    filterByMonth = true
                                    if (selectedMonth == 11) {
                                        selectedMonth = 0
                                        selectedYear += 1
                                    } else {
                                        selectedMonth += 1
                                    }
                                },
                                modifier = Modifier.size(36.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.ChevronRight,
                                    contentDescription = "Próximo mês",
                                    tint = AppColors.TextPrimary
                                )
                            }
                        }

                        TextButton(
                            onClick = { filterByMonth = !filterByMonth },
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = if (filterByMonth) "Ver tudo" else "Mês atual",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = accentColor
                            )
                        }
                    }
                }

                // Cartão principal de resumo financeiro do período
                item {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(18.dp),
                        colors = CardDefaults.cardColors(containerColor = accentContainer),
                        border = BorderStroke(1.dp, accentColor.copy(alpha = 0.45f))
                    ) {
                        Column(modifier = Modifier.padding(windowSpec.cardPadding)) {
                            Text(
                                text = if (selectedVault == VaultType.EMPRESA) {
                                    if (filterByMonth) "Caixa Livre do Mês (Empresa)" else "Caixa Livre Total (Empresa)"
                                } else {
                                    if (filterByMonth) "Saldo Disponível do Mês (Pessoal)" else "Saldo Disponível Total (Pessoal)"
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                color = accentColor,
                                fontWeight = FontWeight.SemiBold
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = FormatAndIntentUtils.formatCurrency(periodSummary.saldoDisponivel),
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                                fontSize = windowSpec.balanceFontSize,
                                color = Color.White,
                                maxLines = 1
                            )

                            if (filterByMonth) {
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = "Saldo acumulado total: \${FormatAndIntentUtils.formatCurrency(allTimeSummary.saldoDisponivel)}",
                                    fontSize = 12.sp,
                                    color = AppColors.TextSecondary
                                )
                            }

                            if (periodSummary.totalFiadoPendente > 0.0) {
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = "Fiado a receber (fora do caixa): \${FormatAndIntentUtils.formatCurrency(periodSummary.totalFiadoPendente)}",
                                    fontSize = 12.sp,
                                    color = AppColors.FiadoYellow,
                                    fontWeight = FontWeight.Medium
                                )
                            }

                            Spacer(modifier = Modifier.height(14.dp))
                            HorizontalDivider(color = accentColor.copy(alpha = 0.25f))
                            Spacer(modifier = Modifier.height(12.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column {
                                    Text(
                                        text = "Total de Entradas",
                                        style = MaterialTheme.typography.bodyMedium
                                    )
                                    Text(
                                        text = FormatAndIntentUtils.formatCurrency(periodSummary.totalEntradas),
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.SemiBold,
                                        color = AppColors.PessoalGreen,
                                        fontSize = 16.sp
                                    )
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    Text(
                                        text = "Total de Saídas",
                                        style = MaterialTheme.typography.bodyMedium
                                    )
                                    Text(
                                        text = FormatAndIntentUtils.formatCurrency(periodSummary.totalSaidas),
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.SemiBold,
                                        color = AppColors.SaidaRed,
                                        fontSize = 16.sp
                                    )
                                }
                            }
                        }
                    }
                }

                // Dois botões grandes lado a lado: + Entrada (Verde) e - Saída (Vermelho)
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Button(
                            onClick = { dialogTransactionType = TransactionType.ENTRADA },
                            modifier = Modifier
                                .weight(1f)
                                .height(windowSpec.buttonHeight),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = AppColors.PessoalGreen,
                                contentColor = Color(0xFF052E16)
                            )
                        ) {
                            Icon(imageVector = Icons.Rounded.Add, contentDescription = null)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(text = "+ Entrada", fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = { dialogTransactionType = TransactionType.SAIDA },
                            modifier = Modifier
                                .weight(1f)
                                .height(windowSpec.buttonHeight),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = AppColors.SaidaRed,
                                contentColor = Color.White
                            )
                        ) {
                            Icon(imageVector = Icons.Rounded.Remove, contentDescription = null)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(text = "- Saída", fontWeight = FontWeight.Bold)
                        }
                    }
                }

                // Exclusivamente na aba Empresa: Transferir Lucro / Pró-labore para Pessoal
                if (selectedVault == VaultType.EMPRESA) {
                    item {
                        OutlinedButton(
                            onClick = { showTransferDialog = true },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(50.dp),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, AppColors.EmpresaBlue)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.SwapHoriz,
                                contentDescription = null,
                                tint = AppColors.EmpresaBlue
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "Transferir Lucro / Pró-labore para Pessoal",
                                color = AppColors.EmpresaBlue,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }

                // Busca rápida e filtros de lançamentos
                item {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Lançamentos (\${filteredEntries.size})",
                                style = MaterialTheme.typography.titleMedium
                            )
                            TextButton(
                                onClick = {
                                    FormatAndIntentUtils.shareMonthlySummaryOnWhatsApp(
                                        context = context,
                                        profileName = profileName,
                                        vault = selectedVault,
                                        periodLabel = periodLabel,
                                        summary = periodSummary,
                                        entryCount = periodEntries.size
                                    )
                                },
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Rounded.Send,
                                    contentDescription = null,
                                    tint = AppColors.WhatsAppGreen,
                                    modifier = Modifier.size(15.dp)
                                )
                                Spacer(modifier = Modifier.width(5.dp))
                                Text(
                                    text = "Resumo no Zap",
                                    color = AppColors.WhatsAppGreen,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }

                        if (periodEntries.isNotEmpty() || searchQuery.isNotBlank()) {
                            OutlinedTextField(
                                value = searchQuery,
                                onValueChange = { searchQuery = it },
                                placeholder = { Text("Buscar por cliente, descrição ou categoria...") },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Rounded.Search,
                                        contentDescription = null,
                                        tint = AppColors.TextSecondary
                                    )
                                },
                                trailingIcon = {
                                    if (searchQuery.isNotEmpty()) {
                                        IconButton(onClick = { searchQuery = "" }) {
                                            Icon(
                                                imageVector = Icons.Rounded.Close,
                                                contentDescription = "Limpar busca",
                                                tint = AppColors.TextSecondary
                                            )
                                        }
                                    }
                                },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = accentColor,
                                    unfocusedBorderColor = AppColors.Border,
                                    focusedContainerColor = AppColors.Surface,
                                    unfocusedContainerColor = AppColors.Surface
                                ),
                                modifier = Modifier.fillMaxWidth()
                            )

                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                EntryFilter.entries.forEach { filter ->
                                    val isSelected = selectedFilter == filter
                                    val chipColor = when (filter) {
                                        EntryFilter.FIADO -> AppColors.FiadoYellow
                                        EntryFilter.ENTRADAS -> AppColors.PessoalGreen
                                        EntryFilter.SAIDAS -> AppColors.SaidaRed
                                        EntryFilter.TODOS -> accentColor
                                    }
                                    FilterChip(
                                        selected = isSelected,
                                        onClick = { selectedFilter = filter },
                                        label = { Text(filter.label, fontSize = 12.sp) },
                                        colors = FilterChipDefaults.filterChipColors(
                                            selectedContainerColor = chipColor.copy(alpha = 0.2f),
                                            selectedLabelColor = chipColor
                                        )
                                    )
                                }
                            }
                        }
                    }
                }

                if (filteredEntries.isEmpty()) {
                    item {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp),
                            colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
                            border = BorderStroke(1.dp, AppColors.Border)
                        ) {
                            Text(
                                text = if (periodEntries.isEmpty()) {
                                    "Nenhum lançamento em \$periodLabel. Toque em + Entrada ou - Saída para registrar."
                                } else {
                                    "Nenhum lançamento encontrado com esse filtro ou busca."
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                modifier = Modifier.padding(20.dp)
                            )
                        }
                    }
                } else {
                    items(items = filteredEntries, key = { it.id }) { entry ->
                        FinancialEntryCard(
                            entry = entry,
                            onMarkReceived = {
                                val updated = repository.markFiadoAsReceived(selectedVault, entry.id)
                                if (selectedVault == VaultType.EMPRESA) {
                                    empresaEntries = updated
                                } else {
                                    pessoalEntries = updated
                                }
                                Toast.makeText(context, "Fiado baixado no caixa!", Toast.LENGTH_SHORT).show()
                            },
                            onShareWhatsApp = {
                                FormatAndIntentUtils.shareEntryOnWhatsApp(context, selectedVault, entry)
                            },
                            onEditClick = {
                                entryBeingEdited = entry
                            },
                            onDeleteClick = {
                                entryPendingDelete = entry
                            }
                        )
                    }
                }
            }
        }
    }

    if (showSettingsDialog) {
        SettingsAndBackupDialog(
            profileName = profileName,
            activeVaultLabel = selectedVault.label,
            deviceCode = deviceCode,
            onDismiss = { showSettingsDialog = false },
            onEditProfile = {
                showSettingsDialog = false
                showProfileDialog = true
            },
            onExportBackup = {
                showSettingsDialog = false
                exportBackupLauncher.launch(FormatAndIntentUtils.buildBackupFileName())
            },
            onRestoreBackup = {
                showSettingsDialog = false
                restoreBackupLauncher.launch(arrayOf("application/json", "text/plain", "*/*"))
            },
            onExportCsv = {
                showSettingsDialog = false
                exportCsvLauncher.launch(FormatAndIntentUtils.buildCsvFileName(selectedVault))
            },
            onShareSummary = {
                showSettingsDialog = false
                FormatAndIntentUtils.shareMonthlySummaryOnWhatsApp(
                    context = context,
                    profileName = profileName,
                    vault = selectedVault,
                    periodLabel = periodLabel,
                    summary = periodSummary,
                    entryCount = periodEntries.size
                )
            },
            onOpenAdminPanel = onOpenAdminPanel?.let { openAdmin ->
                {
                    showSettingsDialog = false
                    openAdmin()
                }
            }
        )
    }

    if (showProfileDialog) {
        ProfileNameDialog(
            currentName = profileName,
            onDismiss = { showProfileDialog = false },
            onSave = { updatedName ->
                repository.saveProfileName(updatedName)
                profileName = repository.loadProfileName()
                showProfileDialog = false
            }
        )
    }

    // Modal de novo lançamento
    dialogTransactionType?.let { txType ->
        TransactionEntryDialog(
            transactionType = txType,
            vaultLabel = selectedVault.label,
            editingEntry = null,
            onDismiss = { dialogTransactionType = null },
            onSave = { amount, description, category ->
                val updated = repository.addEntry(
                    vault = selectedVault,
                    type = txType,
                    amount = amount,
                    description = description,
                    category = category
                )
                if (selectedVault == VaultType.EMPRESA) {
                    empresaEntries = updated
                } else {
                    pessoalEntries = updated
                }
                dialogTransactionType = null
            }
        )
    }

    // Modal de edição de lançamento existente
    entryBeingEdited?.let { existing ->
        TransactionEntryDialog(
            transactionType = existing.type,
            vaultLabel = selectedVault.label,
            editingEntry = existing,
            onDismiss = { entryBeingEdited = null },
            onSave = { amount, description, category ->
                val updated = repository.updateEntry(
                    vault = selectedVault,
                    entryId = existing.id,
                    amount = amount,
                    description = description,
                    category = category
                )
                if (selectedVault == VaultType.EMPRESA) {
                    empresaEntries = updated
                } else {
                    pessoalEntries = updated
                }
                entryBeingEdited = null
                Toast.makeText(context, "Lançamento atualizado.", Toast.LENGTH_SHORT).show()
            }
        )
    }

    // Diálogo de transferência Empresa -> Pessoal
    if (showTransferDialog) {
        TransferProfitDialog(
            availableCash = allTimeSummary.saldoDisponivel,
            onDismiss = { showTransferDialog = false },
            onConfirm = { amount, note ->
                val (newEmpresa, newPessoal) = repository.transferProfitToPersonal(amount, note)
                empresaEntries = newEmpresa
                pessoalEntries = newPessoal
                showTransferDialog = false
                Toast.makeText(
                    context,
                    "Transferência concluída para o cofre Pessoal.",
                    Toast.LENGTH_SHORT
                ).show()
            }
        )
    }

    // Confirmação de exclusão
    entryPendingDelete?.let { entry ->
        AlertDialog(
            onDismissRequest = { entryPendingDelete = null },
            containerColor = AppColors.SurfaceElevated,
            title = { Text("Excluir lançamento?") },
            text = {
                Text(
                    "Deseja remover \\"\${entry.description.ifBlank { entry.category.label }}\\" de \${FormatAndIntentUtils.formatCurrency(entry.amount)}?"
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        val updated = repository.deleteEntry(selectedVault, entry.id)
                        if (selectedVault == VaultType.EMPRESA) {
                            empresaEntries = updated
                        } else {
                            pessoalEntries = updated
                        }
                        entryPendingDelete = null
                    }
                ) {
                    Text("Excluir", color = AppColors.SaidaRed)
                }
            },
            dismissButton = {
                TextButton(onClick = { entryPendingDelete = null }) {
                    Text("Cancelar", color = AppColors.TextSecondary)
                }
            }
        )
    }
}

@Composable
private fun FinancialEntryCard(
    entry: FinancialEntry,
    onMarkReceived: () -> Unit,
    onShareWhatsApp: () -> Unit,
    onEditClick: () -> Unit,
    onDeleteClick: () -> Unit
) {
    val isFiado = entry.isPendingFiado
    val containerColor = if (isFiado) AppColors.FiadoYellowContainer else AppColors.Surface
    val borderColor = if (isFiado) AppColors.FiadoYellow.copy(alpha = 0.65f) else AppColors.Border
    val amountColor = when {
        isFiado -> AppColors.FiadoYellow
        entry.type == TransactionType.ENTRADA -> AppColors.PessoalGreen
        else -> AppColors.SaidaRed
    }
    val prefix = when {
        isFiado -> ""
        entry.type == TransactionType.ENTRADA -> "+ "
        else -> "- "
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = containerColor),
        border = BorderStroke(1.dp, borderColor)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = entry.description.ifBlank { entry.category.label },
                        style = MaterialTheme.typography.titleMedium,
                        color = AppColors.TextPrimary,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (isFiado) {
                            "Fiado (A Receber) · \${FormatAndIntentUtils.formatDateTime(entry.timestampMillis)}"
                        } else {
                            "\${entry.category.label} · \${FormatAndIntentUtils.formatDateTime(entry.timestampMillis)}"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = if (isFiado) AppColors.FiadoYellow else AppColors.TextSecondary
                    )
                    entry.paidAtMillis?.let { paidAt ->
                        Text(
                            text = "Quitado em \${FormatAndIntentUtils.formatShortDate(paidAt)}",
                            fontSize = 11.sp,
                            color = AppColors.PessoalGreen,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }

                Spacer(modifier = Modifier.width(12.dp))

                Text(
                    text = "\$prefix\${FormatAndIntentUtils.formatCurrency(entry.amount)}",
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    color = amountColor
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (isFiado) {
                    Button(
                        onClick = onMarkReceived,
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = AppColors.PessoalGreen,
                            contentColor = Color(0xFF052E16)
                        ),
                        modifier = Modifier.height(36.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.CheckCircle,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(text = "Receber", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    }
                }

                OutlinedButton(
                    onClick = onShareWhatsApp,
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                    border = BorderStroke(1.dp, AppColors.WhatsAppGreen),
                    modifier = Modifier.height(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.Send,
                        contentDescription = null,
                        tint = AppColors.WhatsAppGreen,
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(text = "Zap", color = AppColors.WhatsAppGreen, fontSize = 13.sp)
                }

                Spacer(modifier = Modifier.weight(1f))

                IconButton(
                    onClick = onEditClick,
                    modifier = Modifier.size(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Edit,
                        contentDescription = "Editar lançamento",
                        tint = AppColors.TextSecondary,
                        modifier = Modifier.size(19.dp)
                    )
                }

                IconButton(
                    onClick = onDeleteClick,
                    modifier = Modifier.size(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteOutline,
                        contentDescription = "Excluir lançamento",
                        tint = AppColors.TextSecondary
                    )
                }
            }
        }
    }
}
`,
  },
  {
    id: 'transaction-dialogs',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/components/TransactionDialogs.kt',
    name: 'TransactionDialogs.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Diálogos nativos de lançamento (novo/editar), transferência Pró-labore, perfil personalizável e painel de Dados e Backup (JSON/CSV/WhatsApp/Licença).',
    content: `package com.gestaooffline.financeiro.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.Save
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gestaooffline.financeiro.data.FinancialEntry
import com.gestaooffline.financeiro.data.TransactionCategory
import com.gestaooffline.financeiro.data.TransactionType
import com.gestaooffline.financeiro.ui.theme.AppColors
import com.gestaooffline.financeiro.util.FormatAndIntentUtils

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TransactionEntryDialog(
    transactionType: TransactionType,
    vaultLabel: String,
    editingEntry: FinancialEntry? = null,
    onDismiss: () -> Unit,
    onSave: (amount: Double, description: String, category: TransactionCategory) -> Unit
) {
    val isEditing = editingEntry != null
    var amountText by remember(editingEntry?.id) {
        mutableStateOf(
            editingEntry?.let { FormatAndIntentUtils.formatDecimalForField(it.amount) }.orEmpty()
        )
    }
    var descriptionText by remember(editingEntry?.id) {
        mutableStateOf(editingEntry?.description.orEmpty())
    }
    var selectedCategory by remember(editingEntry?.id) {
        mutableStateOf(editingEntry?.category ?: TransactionCategory.PIX)
    }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val availableCategories = remember(transactionType) {
        if (transactionType == TransactionType.SAIDA) {
            TransactionCategory.entries.filterNot { it.isFiado }
        } else {
            TransactionCategory.entries
        }
    }

    val confirmColor = if (transactionType == TransactionType.ENTRADA) {
        AppColors.PessoalGreen
    } else {
        AppColors.SaidaRed
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = AppColors.SurfaceElevated,
        title = {
            val action = if (isEditing) "Editar" else "Nova"
            Text(
                text = if (transactionType == TransactionType.ENTRADA) {
                    "\$action Entrada · \$vaultLabel"
                } else {
                    "\$action Saída · \$vaultLabel"
                }
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
            ) {
                OutlinedTextField(
                    value = amountText,
                    onValueChange = {
                        amountText = it
                        errorMessage = null
                    },
                    label = { Text("Valor (R\$)") },
                    placeholder = { Text("0,00") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = descriptionText,
                    onValueChange = { descriptionText = it },
                    label = { Text("Descrição / Nome do Cliente") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(14.dp))

                Text(
                    text = "Categoria",
                    style = MaterialTheme.typography.bodyMedium
                )
                Spacer(modifier = Modifier.height(8.dp))

                FlowRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    availableCategories.forEach { category ->
                        val isSelected = selectedCategory == category
                        FilterChip(
                            selected = isSelected,
                            onClick = { selectedCategory = category },
                            label = { Text(category.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = if (category.isFiado) {
                                    AppColors.FiadoYellowContainer
                                } else {
                                    AppColors.EmpresaBlueContainer
                                },
                                selectedLabelColor = if (category.isFiado) {
                                    AppColors.FiadoYellow
                                } else {
                                    Color.White
                                }
                            )
                        )
                    }
                }

                if (selectedCategory.isFiado && transactionType == TransactionType.ENTRADA) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Lançamentos em Fiado ficam destacados em amarelo e não entram no Caixa Livre até clicar em Receber.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = AppColors.FiadoYellow
                    )
                }

                if (errorMessage != null) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = errorMessage.orEmpty(),
                        color = AppColors.SaidaRed,
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val value = FormatAndIntentUtils.parseDecimalInput(amountText)
                    if (value == null) {
                        errorMessage = "Informe um valor numérico maior que zero."
                    } else {
                        onSave(value, descriptionText, selectedCategory)
                    }
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = confirmColor,
                    contentColor = if (transactionType == TransactionType.ENTRADA) {
                        Color(0xFF052E16)
                    } else {
                        Color.White
                    }
                )
            ) {
                Text(if (isEditing) "Atualizar" else "Salvar")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = AppColors.TextSecondary)
            }
        }
    )
}

@Composable
fun TransferProfitDialog(
    availableCash: Double,
    onDismiss: () -> Unit,
    onConfirm: (amount: Double, note: String) -> Unit
) {
    var amountText by remember { mutableStateOf("") }
    var noteText by remember { mutableStateOf("Pró-labore mensal") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = AppColors.SurfaceElevated,
        title = { Text("Transferir Lucro / Pró-labore") },
        text = {
            Column(modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = "Caixa Livre acumulado: \${FormatAndIntentUtils.formatCurrency(availableCash)}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = AppColors.EmpresaBlue
                )
                Spacer(modifier = Modifier.height(12.dp))
                OutlinedTextField(
                    value = amountText,
                    onValueChange = {
                        amountText = it
                        errorMessage = null
                    },
                    label = { Text("Valor da transferência (R\$)") },
                    placeholder = { Text("0,00") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                OutlinedTextField(
                    value = noteText,
                    onValueChange = { noteText = it },
                    label = { Text("Observação (opcional)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                if (errorMessage != null) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = errorMessage.orEmpty(),
                        color = AppColors.SaidaRed,
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val value = FormatAndIntentUtils.parseDecimalInput(amountText)
                    if (value == null) {
                        errorMessage = "Informe um valor válido maior que zero."
                    } else {
                        onConfirm(value, noteText)
                    }
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = AppColors.EmpresaBlue,
                    contentColor = Color.White
                )
            ) {
                Text("Transferir")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = AppColors.TextSecondary)
            }
        }
    )
}

@Composable
fun ProfileNameDialog(
    currentName: String,
    onDismiss: () -> Unit,
    onSave: (String) -> Unit
) {
    var nameText by remember { mutableStateOf(currentName) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = AppColors.SurfaceElevated,
        title = { Text("Nome do Perfil") },
        text = {
            Column(modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = "Personalize como desejar (ex: Contabilidade Família Roque, Loja Centro).",
                    style = MaterialTheme.typography.bodyMedium
                )
                Spacer(modifier = Modifier.height(12.dp))
                OutlinedTextField(
                    value = nameText,
                    onValueChange = { nameText = it },
                    label = { Text("Nome exibido no topo") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onSave(nameText) },
                colors = ButtonDefaults.buttonColors(
                    containerColor = AppColors.EmpresaBlue,
                    contentColor = Color.White
                )
            ) {
                Text("Salvar")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = AppColors.TextSecondary)
            }
        }
    )
}

@Composable
fun SettingsAndBackupDialog(
    profileName: String,
    activeVaultLabel: String,
    deviceCode: String,
    onDismiss: () -> Unit,
    onEditProfile: () -> Unit,
    onExportBackup: () -> Unit,
    onRestoreBackup: () -> Unit,
    onExportCsv: () -> Unit,
    onShareSummary: () -> Unit,
    onOpenAdminPanel: (() -> Unit)? = null
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = AppColors.SurfaceElevated,
        title = { Text("Dados e Backup") },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "Perfil atual: \$profileName",
                    style = MaterialTheme.typography.bodyMedium,
                    color = AppColors.TextPrimary,
                    fontWeight = FontWeight.Medium
                )

                OutlinedButton(
                    onClick = onEditProfile,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, AppColors.Border)
                ) {
                    Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Renomear Perfil")
                }

                HorizontalDivider(color = AppColors.Border)

                Text(
                    text = "Backup 100% offline no aparelho",
                    fontSize = 12.sp,
                    color = AppColors.TextSecondary
                )

                Button(
                    onClick = onExportBackup,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = AppColors.EmpresaBlue,
                        contentColor = Color.White
                    )
                ) {
                    Icon(Icons.Rounded.Save, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Salvar Backup Completo (.json)")
                }

                OutlinedButton(
                    onClick = onRestoreBackup,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, AppColors.EmpresaBlue)
                ) {
                    Icon(
                        Icons.Rounded.Restore,
                        contentDescription = null,
                        tint = AppColors.EmpresaBlue,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Restaurar Backup (.json)", color = AppColors.EmpresaBlue)
                }

                OutlinedButton(
                    onClick = onExportCsv,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, AppColors.Border)
                ) {
                    Icon(Icons.Rounded.Description, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Exportar Planilha Excel (.csv · \$activeVaultLabel)")
                }

                OutlinedButton(
                    onClick = onShareSummary,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, AppColors.WhatsAppGreen)
                ) {
                    Icon(
                        Icons.AutoMirrored.Rounded.Send,
                        contentDescription = null,
                        tint = AppColors.WhatsAppGreen,
                        modifier = Modifier.size(17.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Enviar Extrato no WhatsApp", color = AppColors.WhatsAppGreen)
                }

                HorizontalDivider(color = AppColors.Border)

                Text(
                    text = "Licença ativa · ID: \$deviceCode",
                    fontFamily = FontFamily.Monospace,
                    fontSize = 11.sp,
                    color = AppColors.TextSecondary
                )

                if (onOpenAdminPanel != null) {
                    Spacer(modifier = Modifier.height(6.dp))
                    TextButton(
                        onClick = onOpenAdminPanel,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "Voltar ao Painel Administrativo",
                            color = AppColors.TextSecondary,
                            fontSize = 12.sp
                        )
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text("Fechar", color = AppColors.TextPrimary)
            }
        }
    )
}
`,
  },
  {
    id: 'monthly-budget-screen',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/screens/MonthlyBudgetScreen.kt',
    name: 'MonthlyBudgetScreen.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Tela de Renda Mensal, Contas do Mês (Luz, Água, Condomínio, Aluguel, Carro, Investimento), avaliação automática do salário e Fundo de Emergência inteligente.',
    content: `package com.gestaooffline.financeiro.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.Savings
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gestaooffline.financeiro.data.BillCategory
import com.gestaooffline.financeiro.data.BudgetHealthStatus
import com.gestaooffline.financeiro.data.GoalAccountingPlan
import com.gestaooffline.financeiro.data.GoalPlanStatus
import com.gestaooffline.financeiro.data.MonthlyBill
import com.gestaooffline.financeiro.data.MonthlyBudgetSummary
import com.gestaooffline.financeiro.data.SavingsGoal
import com.gestaooffline.financeiro.ui.theme.AppColors
import com.gestaooffline.financeiro.util.FormatAndIntentUtils

private val BILL_SUGGESTIONS = listOf(
    "Luz",
    "Água",
    "Condomínio",
    "Aluguel",
    "Carro",
    "Investimento",
    "Internet",
    "Mercado"
)

private val GOAL_SUGGESTIONS = listOf(
    "Viagem",
    "Carro",
    "Casa",
    "Notebook",
    "Casamento",
    "Estudos"
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MonthlyBudgetContent(
    budgetSummary: MonthlyBudgetSummary,
    bills: List<MonthlyBill>,
    goals: List<SavingsGoal>,
    onSaveIncome: (Double) -> Unit,
    onAddBill: (name: String, amount: Double, category: BillCategory) -> Unit,
    onToggleBillPaid: (String) -> Unit,
    onDeleteBill: (String) -> Unit,
    onAdjustEmergencyFund: (Double) -> Unit,
    onChangeTargetMonths: (Int) -> Unit,
    onAddGoal: (title: String, targetAmount: Double, desiredMonths: Int) -> Unit,
    onAdjustGoalBalance: (goalId: String, delta: Double) -> Unit,
    onDeleteGoal: (goalId: String) -> Unit
) {
    var showIncomeDialog by remember { mutableStateOf(false) }
    var showAddBillDialog by remember { mutableStateOf(false) }
    var prefillBillName by remember { mutableStateOf("") }
    var emergencyDialogIsDeposit by remember { mutableStateOf<Boolean?>(null) }

    var showAddGoalDialog by remember { mutableStateOf(false) }
    var prefillGoalTitle by remember { mutableStateOf("") }
    var goalDepositTarget by remember { mutableStateOf<Pair<SavingsGoal, Boolean>?>(null) }

    val freeAfterBillsAndEmergency = (budgetSummary.freeAfterBills - budgetSummary.suggestedMonthlyReserve).coerceAtLeast(0.0)
    val goalPlans = remember(goals, budgetSummary.freeAfterBills, freeAfterBillsAndEmergency) {
        goals.map { goal ->
            GoalAccountingPlan.analyze(
                goal = goal,
                freeAfterBills = budgetSummary.freeAfterBills,
                freeAfterBillsAndEmergency = freeAfterBillsAndEmergency
            )
        }
    }
    val totalGoalsPerMonth = remember(goalPlans) {
        goalPlans.sumOf { it.monthlyContribution }
    }
    val totalGoalsSaved = remember(goals) {
        goals.sumOf { it.currentAmount }
    }
    val totalGoalsTarget = remember(goals) {
        goals.sumOf { it.targetAmount }
    }
    val totalGoalsRemaining = remember(goalPlans) {
        goalPlans.sumOf { it.remainingAmount }
    }
    val totalGoalsProgressPct = remember(totalGoalsSaved, totalGoalsTarget) {
        if (totalGoalsTarget > 0.0) ((totalGoalsSaved / totalGoalsTarget) * 100.0).coerceIn(0.0, 100.0) else 0.0
    }
    val completedGoalsCount = remember(goalPlans) {
        goalPlans.count { it.status == GoalPlanStatus.CONCLUIDA }
    }
    val finalFreeBalance = budgetSummary.freeAfterBills - budgetSummary.suggestedMonthlyReserve - totalGoalsPerMonth

    val statusColor = when (budgetSummary.healthStatus) {
        BudgetHealthStatus.SAUDAVEL -> AppColors.PessoalGreen
        BudgetHealthStatus.ATENCAO -> AppColors.FiadoYellow
        BudgetHealthStatus.APERTADO -> AppColors.SaidaRed
        BudgetHealthStatus.SEM_RENDA -> AppColors.TextSecondary
    }

    val windowSpec = com.gestaooffline.financeiro.ui.theme.LocalAppWindowSpec.current

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .let { mod ->
                if (windowSpec.maxContentWidth != androidx.compose.ui.unit.Dp.Unspecified) {
                    mod.widthIn(max = windowSpec.maxContentWidth)
                } else {
                    mod
                }
            },
        contentPadding = PaddingValues(windowSpec.horizontalPadding),
        verticalArrangement = Arrangement.spacedBy(windowSpec.sectionSpacing)
    ) {
        // Card Renda Mensal & Avaliação Automática
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
                border = BorderStroke(1.dp, AppColors.Border)
            ) {
                Column(modifier = Modifier.padding(windowSpec.cardPadding)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Renda Mensal Base",
                                style = MaterialTheme.typography.bodyMedium
                            )
                            Text(
                                text = FormatAndIntentUtils.formatCurrency(budgetSummary.monthlyIncome),
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                                fontSize = windowSpec.incomeFontSize,
                                maxLines = 1,
                                color = AppColors.TextPrimary
                            )
                        }
                        OutlinedButton(
                            onClick = { showIncomeDialog = true },
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, AppColors.EmpresaBlue)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Edit,
                                contentDescription = null,
                                tint = AppColors.EmpresaBlue,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Definir", color = AppColors.EmpresaBlue)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    val progress = (budgetSummary.committedPercent / 100.0).toFloat().coerceIn(0f, 1f)
                    LinearProgressIndicator(
                        progress = { progress },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp),
                        color = statusColor,
                        trackColor = AppColors.SurfaceElevated
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Avaliação: \${budgetSummary.healthStatus.label}",
                            color = statusColor,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp
                        )
                        Text(
                            text = "\${"%.0f".format(budgetSummary.committedPercent)}% comprometida",
                            color = AppColors.TextSecondary,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 12.sp
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    HorizontalDivider(color = AppColors.Border)
                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Contas do Mês", style = MaterialTheme.typography.bodyMedium)
                            Text(
                                text = FormatAndIntentUtils.formatCurrency(budgetSummary.totalBills),
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                color = AppColors.SaidaRed
                            )
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text("Sobra após contas", style = MaterialTheme.typography.bodyMedium)
                            Text(
                                text = FormatAndIntentUtils.formatCurrency(budgetSummary.freeAfterBills),
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                color = if (budgetSummary.freeAfterBills >= 0) AppColors.PessoalGreen else AppColors.SaidaRed
                            )
                        }
                    }
                }
            }
        }

        // Card Fundo de Emergência com Sugestão Automática
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = AppColors.PessoalGreenContainer),
                border = BorderStroke(1.dp, AppColors.PessoalGreen.copy(alpha = 0.45f))
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.Savings,
                            contentDescription = null,
                            tint = AppColors.PessoalGreen,
                            modifier = Modifier.size(22.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Fundo de Emergência",
                            style = MaterialTheme.typography.titleMedium
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = if (budgetSummary.suggestedMonthlyReserve > 0.0) {
                            "Sugestão mensal: \${FormatAndIntentUtils.formatCurrency(budgetSummary.suggestedMonthlyReserve)} (\${budgetSummary.suggestedPercentOfIncome}% do salário)"
                        } else {
                            budgetSummary.suggestionReason
                        },
                        color = AppColors.PessoalGreen,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 14.sp
                    )
                    if (budgetSummary.suggestedMonthlyReserve > 0.0) {
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = budgetSummary.suggestionReason,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Guardado: \${FormatAndIntentUtils.formatCurrency(budgetSummary.emergencyCurrent)}",
                            fontFamily = FontFamily.Monospace,
                            fontSize = 13.sp,
                            color = AppColors.TextPrimary
                        )
                        Text(
                            text = "Meta (\${budgetSummary.emergencyTargetMonths}m): \${FormatAndIntentUtils.formatCurrency(budgetSummary.emergencyTargetAmount)}",
                            fontFamily = FontFamily.Monospace,
                            fontSize = 12.sp,
                            color = AppColors.TextSecondary
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    LinearProgressIndicator(
                        progress = { (budgetSummary.emergencyProgressPercent / 100.0).toFloat().coerceIn(0f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp),
                        color = AppColors.PessoalGreen,
                        trackColor = AppColors.Surface
                    )

                    budgetSummary.estimatedMonthsToGoal?.let { months ->
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (months == 0) "Meta do fundo alcançada!" else "Previsão p/ atingir a meta: ~\$months meses",
                            style = MaterialTheme.typography.bodyMedium,
                            color = AppColors.TextPrimary
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(3, 6, 12).forEach { months ->
                            FilterChip(
                                selected = budgetSummary.emergencyTargetMonths == months,
                                onClick = { onChangeTargetMonths(months) },
                                label = { Text("\$months meses") }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (budgetSummary.suggestedMonthlyReserve > 0.0) {
                            Button(
                                onClick = { onAdjustEmergencyFund(budgetSummary.suggestedMonthlyReserve) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = AppColors.PessoalGreen,
                                    contentColor = Color(0xFF052E16)
                                ),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Guardar Sugestão", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                        OutlinedButton(
                            onClick = { emergencyDialogIsDeposit = true },
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, AppColors.PessoalGreen)
                        ) {
                            Text("+ Depositar", color = AppColors.PessoalGreen, fontSize = 12.sp)
                        }
                        OutlinedButton(
                            onClick = { emergencyDialogIsDeposit = false },
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, AppColors.Border)
                        ) {
                            Text("- Retirar", color = AppColors.TextSecondary, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Seção Metas & Contabilidade Programada
        item {
            Spacer(modifier = Modifier.height(4.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Rounded.Flag,
                        contentDescription = null,
                        tint = AppColors.EmpresaBlue,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(text = "Metas e Planejamento", style = MaterialTheme.typography.titleMedium)
                }
                Button(
                    onClick = {
                        prefillGoalTitle = ""
                        showAddGoalDialog = true
                    },
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = AppColors.EmpresaBlue,
                        contentColor = Color.White
                    ),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Nova Meta", fontSize = 12.sp)
                }
            }
        }

        // Atalhos de metas
        item {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                GOAL_SUGGESTIONS.forEach { label ->
                    FilterChip(
                        selected = false,
                        onClick = {
                            prefillGoalTitle = label
                            showAddGoalDialog = true
                        },
                        label = { Text("+ \$label", fontSize = 12.sp) }
                    )
                }
            }
        }

        // Saldo consolidado atualizado de todos os objetivos (sempre visível mesmo sem renda mensal)
        if (goals.isNotEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = AppColors.PessoalGreenContainer),
                    border = BorderStroke(1.dp, AppColors.PessoalGreen.copy(alpha = 0.45f))
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Saldo Total dos Objetivos",
                                style = MaterialTheme.typography.titleMedium,
                                fontSize = 14.sp,
                                color = AppColors.PessoalGreen
                            )
                            Text(
                                text = "\$completedGoalsCount de \${goals.size} concluídas",
                                fontSize = 11.sp,
                                color = AppColors.TextSecondary
                            )
                        }

                        Text(
                            text = FormatAndIntentUtils.formatCurrency(totalGoalsSaved),
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold,
                            fontSize = 24.sp,
                            color = Color.White
                        )

                        LinearProgressIndicator(
                            progress = { (totalGoalsProgressPct / 100.0).toFloat().coerceIn(0f, 1f) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp),
                            color = AppColors.PessoalGreen,
                            trackColor = AppColors.Background
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = if (totalGoalsRemaining <= 0.0) {
                                    "Todos os objetivos alcançados!"
                                } else {
                                    "Falta: \${FormatAndIntentUtils.formatCurrency(totalGoalsRemaining)}"
                                },
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp,
                                color = if (totalGoalsRemaining <= 0.0) AppColors.PessoalGreen else AppColors.TextPrimary
                            )
                            Text(
                                text = "\${String.format(java.util.Locale.US, \"%.1f\", totalGoalsProgressPct)}% de \${FormatAndIntentUtils.formatCurrency(totalGoalsTarget)}",
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp,
                                color = AppColors.TextSecondary
                            )
                        }
                    }
                }
            }
        }

        // Resumo da contabilidade programada (Contas + Emergência + Metas)
        if (goals.isNotEmpty() && budgetSummary.monthlyIncome > 0.0) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = AppColors.EmpresaBlueContainer),
                    border = BorderStroke(1.dp, AppColors.EmpresaBlue.copy(alpha = 0.45f))
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = "Contabilidade Mensal Programada",
                            style = MaterialTheme.typography.titleMedium,
                            fontSize = 14.sp
                        )
                        Text(
                            text = "Contas (\${FormatAndIntentUtils.formatCurrency(budgetSummary.totalBills)}) + Emergência (\${FormatAndIntentUtils.formatCurrency(budgetSummary.suggestedMonthlyReserve)}) + Metas (\${FormatAndIntentUtils.formatCurrency(totalGoalsPerMonth)})",
                            style = MaterialTheme.typography.bodyMedium,
                            fontSize = 12.sp
                        )
                        Text(
                            text = "Saldo livre final estimado: \${FormatAndIntentUtils.formatCurrency(finalFreeBalance)}",
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold,
                            color = if (finalFreeBalance >= 0.0) AppColors.PessoalGreen else AppColors.SaidaRed,
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }

        if (goalPlans.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
                    border = BorderStroke(1.dp, AppColors.Border)
                ) {
                    Text(
                        text = "Crie uma meta (ex: Viagem, Carro, Casa) e o app mantém seu saldo guardado atualizado, mostra quanto falta e programa quanto guardar por mês.",
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(18.dp)
                    )
                }
            }
        } else {
            items(items = goalPlans, key = { it.goal.id }) { plan ->
                val planColor = when (plan.status) {
                    GoalPlanStatus.CONCLUIDA, GoalPlanStatus.CABENO_ORCAMENTO -> AppColors.PessoalGreen
                    GoalPlanStatus.AJUSTE_SUGERIDO -> AppColors.FiadoYellow
                    GoalPlanStatus.ACIMA_DO_SALDO -> AppColors.SaidaRed
                }

                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
                    border = BorderStroke(1.dp, planColor.copy(alpha = 0.45f))
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(plan.goal.title, style = MaterialTheme.typography.titleMedium)
                                Text(
                                    text = plan.status.label,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = planColor
                                )
                            }
                            IconButton(onClick = { onDeleteGoal(plan.goal.id) }) {
                                Icon(
                                    imageVector = Icons.Rounded.DeleteOutline,
                                    contentDescription = "Excluir meta",
                                    tint = AppColors.TextSecondary
                                )
                            }
                        }

                        // Saldo guardado atualizado em destaque + percentual e quanto falta
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.Bottom
                        ) {
                            Column {
                                Text(
                                    text = "Já guardado",
                                    fontSize = 11.sp,
                                    color = AppColors.TextSecondary
                                )
                                Text(
                                    text = FormatAndIntentUtils.formatCurrency(plan.goal.currentAmount),
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 16.sp,
                                    color = AppColors.PessoalGreen
                                )
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text(
                                    text = if (plan.remainingAmount <= 0.0) {
                                        "Objetivo alcançado!"
                                    } else {
                                        "Falta: \${FormatAndIntentUtils.formatCurrency(plan.remainingAmount)}"
                                    },
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 12.sp,
                                    color = if (plan.remainingAmount <= 0.0) AppColors.PessoalGreen else AppColors.TextPrimary
                                )
                                Text(
                                    text = "Meta: \${FormatAndIntentUtils.formatCurrency(plan.goal.targetAmount)} (\${String.format(java.util.Locale.US, \"%.1f\", plan.progressPercent)}%)",
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp,
                                    color = AppColors.TextSecondary
                                )
                            }
                        }

                        LinearProgressIndicator(
                            progress = { (plan.progressPercent / 100.0).toFloat().coerceIn(0f, 1f) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp),
                            color = planColor,
                            trackColor = AppColors.SurfaceElevated
                        )

                        plan.goal.lastUpdatedMillis?.let { updatedAt ->
                            Text(
                                text = "Saldo atualizado em \${FormatAndIntentUtils.formatShortDate(updatedAt)}",
                                fontSize = 11.sp,
                                color = AppColors.TextSecondary
                            )
                        }

                        Text(
                            text = plan.recommendation,
                            style = MaterialTheme.typography.bodyMedium,
                            fontSize = 12.sp
                        )

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (plan.monthlyContribution > 0.0) {
                                Button(
                                    onClick = { onAdjustGoalBalance(plan.goal.id, plan.monthlyContribution) },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = AppColors.PessoalGreen,
                                        contentColor = Color(0xFF052E16)
                                    ),
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.weight(1f),
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp)
                                ) {
                                    Text(
                                        text = "Guardar \${FormatAndIntentUtils.formatCurrency(plan.monthlyContribution)}",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1
                                    )
                                }
                            }
                            OutlinedButton(
                                onClick = { goalDepositTarget = plan.goal to true },
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, AppColors.EmpresaBlue)
                            ) {
                                Text("+ Depositar", color = AppColors.EmpresaBlue, fontSize = 12.sp)
                            }
                            OutlinedButton(
                                onClick = { goalDepositTarget = plan.goal to false },
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, AppColors.Border)
                            ) {
                                Text("- Retirar", color = AppColors.TextSecondary, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        // Cabeçalho Contas do Mês
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = "Contas do Mês", style = MaterialTheme.typography.titleMedium)
                Button(
                    onClick = {
                        prefillBillName = ""
                        showAddBillDialog = true
                    },
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Adicionar Conta", fontSize = 12.sp)
                }
            }
        }

        // Sugestões rápidas de contas
        item {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                BILL_SUGGESTIONS.forEach { label ->
                    FilterChip(
                        selected = false,
                        onClick = {
                            prefillBillName = label
                            showAddBillDialog = true
                        },
                        label = { Text("+ \$label", fontSize = 12.sp) }
                    )
                }
            }
        }

        if (bills.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
                    border = BorderStroke(1.dp, AppColors.Border)
                ) {
                    Text(
                        text = "Nenhuma conta fixa cadastrada. Use os atalhos acima (Luz, Água, Condomínio, Aluguel, Carro, Investimento) para começar.",
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(18.dp)
                    )
                }
            }
        } else {
            items(items = bills, key = { it.id }) { bill ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = AppColors.Surface),
                    border = BorderStroke(
                        1.dp,
                        if (bill.isPaid) AppColors.PessoalGreen.copy(alpha = 0.5f) else AppColors.Border
                    )
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconButton(onClick = { onToggleBillPaid(bill.id) }) {
                            Icon(
                                imageVector = if (bill.isPaid) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                                contentDescription = if (bill.isPaid) "Marcar como pendente" else "Marcar como paga",
                                tint = if (bill.isPaid) AppColors.PessoalGreen else AppColors.TextSecondary
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(bill.name, style = MaterialTheme.typography.titleMedium)
                            Text(
                                text = "\${bill.category.label} · \${if (bill.isPaid) "Paga" else "Pendente"}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = if (bill.isPaid) AppColors.PessoalGreen else AppColors.TextSecondary
                            )
                        }
                        Text(
                            text = FormatAndIntentUtils.formatCurrency(bill.amount),
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold,
                            color = AppColors.TextPrimary
                        )
                        IconButton(onClick = { onDeleteBill(bill.id) }) {
                            Icon(
                                imageVector = Icons.Rounded.DeleteOutline,
                                contentDescription = "Remover conta",
                                tint = AppColors.TextSecondary
                            )
                        }
                    }
                }
            }
        }
    }

    if (showIncomeDialog) {
        var text by remember {
            mutableStateOf(
                if (budgetSummary.monthlyIncome > 0.0) "%.2f".format(budgetSummary.monthlyIncome) else ""
            )
        }
        var err by remember { mutableStateOf<String?>(null) }
        AlertDialog(
            onDismissRequest = { showIncomeDialog = false },
            containerColor = AppColors.SurfaceElevated,
            title = { Text("Definir Renda Mensal") },
            text = {
                Column {
                    OutlinedTextField(
                        value = text,
                        onValueChange = { text = it; err = null },
                        label = { Text("Salário / Renda mensal (R$)") },
                        placeholder = { Text("3500,00") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (err != null) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(err.orEmpty(), color = AppColors.SaidaRed, fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val value = FormatAndIntentUtils.parseDecimalInput(text)
                    if (value == null) {
                        err = "Informe um valor válido maior que zero."
                    } else {
                        onSaveIncome(value)
                        showIncomeDialog = false
                    }
                }) { Text("Salvar") }
            },
            dismissButton = {
                TextButton(onClick = { showIncomeDialog = false }) { Text("Cancelar") }
            }
        )
    }

    if (showAddBillDialog) {
        var name by remember { mutableStateOf(prefillBillName) }
        var amount by remember { mutableStateOf("") }
        var category by remember { mutableStateOf(BillCategory.MORADIA) }
        var err by remember { mutableStateOf<String?>(null) }
        AlertDialog(
            onDismissRequest = { showAddBillDialog = false },
            containerColor = AppColors.SurfaceElevated,
            title = { Text("Nova Conta do Mês") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it; err = null },
                        label = { Text("Nome da conta") },
                        placeholder = { Text("Ex: Luz, Aluguel, Investimento") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = amount,
                        onValueChange = { amount = it; err = null },
                        label = { Text("Valor mensal (R$)") },
                        placeholder = { Text("0,00") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier.fillMaxWidth()
                    )
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        BillCategory.entries.forEach { cat ->
                            FilterChip(
                                selected = category == cat,
                                onClick = { category = cat },
                                label = { Text(cat.label, fontSize = 12.sp) }
                            )
                        }
                    }
                    if (err != null) {
                        Text(err.orEmpty(), color = AppColors.SaidaRed, fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val value = FormatAndIntentUtils.parseDecimalInput(amount)
                    if (name.isBlank() || value == null) {
                        err = "Informe o nome e um valor maior que zero."
                    } else {
                        onAddBill(name, value, category)
                        showAddBillDialog = false
                    }
                }) { Text("Adicionar") }
            },
            dismissButton = {
                TextButton(onClick = { showAddBillDialog = false }) { Text("Cancelar") }
            }
        )
    }

    emergencyDialogIsDeposit?.let { isDeposit ->
        var text by remember { mutableStateOf("") }
        var err by remember { mutableStateOf<String?>(null) }
        AlertDialog(
            onDismissRequest = { emergencyDialogIsDeposit = null },
            containerColor = AppColors.SurfaceElevated,
            title = { Text(if (isDeposit) "Depositar no Fundo" else "Retirar do Fundo") },
            text = {
                Column {
                    OutlinedTextField(
                        value = text,
                        onValueChange = { text = it; err = null },
                        label = { Text("Valor (R$)") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (err != null) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(err.orEmpty(), color = AppColors.SaidaRed, fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val value = FormatAndIntentUtils.parseDecimalInput(text)
                    if (value == null) {
                        err = "Informe um valor maior que zero."
                    } else {
                        onAdjustEmergencyFund(if (isDeposit) value else -value)
                        emergencyDialogIsDeposit = null
                    }
                }) { Text("Confirmar") }
            },
            dismissButton = {
                TextButton(onClick = { emergencyDialogIsDeposit = null }) { Text("Cancelar") }
            }
        )
    }

    if (showAddGoalDialog) {
        var title by remember { mutableStateOf(prefillGoalTitle) }
        var targetText by remember { mutableStateOf("") }
        var monthsText by remember { mutableStateOf("12") }
        var err by remember { mutableStateOf<String?>(null) }

        AlertDialog(
            onDismissRequest = { showAddGoalDialog = false },
            containerColor = AppColors.SurfaceElevated,
            title = { Text("Nova Meta Financeira") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it; err = null },
                        label = { Text("Objetivo (ex: Viagem, Carro)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = targetText,
                        onValueChange = { targetText = it; err = null },
                        label = { Text("Valor da meta (R$)") },
                        placeholder = { Text("5000,00") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = monthsText,
                        onValueChange = { monthsText = it; err = null },
                        label = { Text("Prazo desejado (meses)") },
                        placeholder = { Text("12") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (err != null) {
                        Text(err.orEmpty(), color = AppColors.SaidaRed, fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val target = FormatAndIntentUtils.parseDecimalInput(targetText)
                    val months = monthsText.trim().toIntOrNull()?.takeIf { it > 0 }
                    if (title.isBlank() || target == null || months == null) {
                        err = "Preencha título, valor e prazo em meses válidos."
                    } else {
                        onAddGoal(title, target, months)
                        showAddGoalDialog = false
                    }
                }) { Text("Programar Meta") }
            },
            dismissButton = {
                TextButton(onClick = { showAddGoalDialog = false }) { Text("Cancelar") }
            }
        )
    }

    goalDepositTarget?.let { (goal, isDeposit) ->
        var text by remember { mutableStateOf("") }
        var err by remember { mutableStateOf<String?>(null) }

        AlertDialog(
            onDismissRequest = { goalDepositTarget = null },
            containerColor = AppColors.SurfaceElevated,
            title = { Text(if (isDeposit) "Depositar em \${goal.title}" else "Retirar de \${goal.title}") },
            text = {
                Column {
                    OutlinedTextField(
                        value = text,
                        onValueChange = { text = it; err = null },
                        label = { Text("Valor (R$)") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (err != null) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(err.orEmpty(), color = AppColors.SaidaRed, fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val value = FormatAndIntentUtils.parseDecimalInput(text)
                    if (value == null) {
                        err = "Informe um valor maior que zero."
                    } else {
                        onAdjustGoalBalance(goal.id, if (isDeposit) value else -value)
                        goalDepositTarget = null
                    }
                }) { Text("Confirmar") }
            },
            dismissButton = {
                TextButton(onClick = { goalDepositTarget = null }) { Text("Cancelar") }
            }
        )
    }
}
`,
  },
  {
    id: 'responsive-layout',
    path: 'app/src/main/java/com/gestaooffline/financeiro/ui/theme/ResponsiveLayout.kt',
    name: 'ResponsiveLayout.kt',
    group: 'Kotlin UI & Theme',
    language: 'kotlin',
    summary:
      'Detecta automaticamente largura, altura, orientação e escala de fonte de qualquer aparelho Android (celular pequeno, padrão, dobrável ou tablet) e ajusta fontes, paddings e largura máxima.',
    content: `package com.gestaooffline.financeiro.ui.theme

import android.content.res.Configuration
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

enum class ScreenClass {
    COMPACT_SMALL, // < 360dp (celulares pequenos / compactos)
    COMPACT,       // 360dp..599dp (smartphones padrão)
    MEDIUM,        // 600dp..839dp (dobráveis abertos / tablets 7-8")
    EXPANDED       // >= 840dp (tablets grandes / paisagem)
}

@Immutable
data class AppWindowSpec(
    val widthDp: Int,
    val heightDp: Int,
    val screenClass: ScreenClass,
    val isLandscape: Boolean,
    val isSmallPhone: Boolean,
    val horizontalPadding: Dp,
    val verticalPadding: Dp,
    val cardPadding: Dp,
    val sectionSpacing: Dp,
    val maxContentWidth: Dp,
    val balanceFontSize: TextUnit,
    val incomeFontSize: TextUnit,
    val codeFontSize: TextUnit,
    val tabFontSize: TextUnit,
    val buttonHeight: Dp
)

val LocalAppWindowSpec = compositionLocalOf {
    AppWindowSpec(
        widthDp = 390,
        heightDp = 844,
        screenClass = ScreenClass.COMPACT,
        isLandscape = false,
        isSmallPhone = false,
        horizontalPadding = 16.dp,
        verticalPadding = 24.dp,
        cardPadding = 18.dp,
        sectionSpacing = 12.dp,
        maxContentWidth = Dp.Unspecified,
        balanceFontSize = 30.sp,
        incomeFontSize = 26.sp,
        codeFontSize = 32.sp,
        tabFontSize = 13.sp,
        buttonHeight = 54.dp
    )
}

/**
 * Lê as dimensões reais da tela via LocalConfiguration (API 24+) e
 * distribui métricas adaptativas para toda a árvore Compose.
 * Quando o usuário gira o aparelho ou abre em tela dividida/dobrável,
 * os valores recalculam automaticamente em tempo real.
 */
@Composable
fun ProvideResponsiveLayout(content: @Composable () -> Unit) {
    val config = LocalConfiguration.current
    val widthDp = config.screenWidthDp
    val heightDp = config.screenHeightDp
    val isLandscape = config.orientation == Configuration.ORIENTATION_LANDSCAPE

    val spec = remember(widthDp, heightDp, isLandscape) {
        val screenClass = when {
            widthDp < 360 -> ScreenClass.COMPACT_SMALL
            widthDp < 600 -> ScreenClass.COMPACT
            widthDp < 840 -> ScreenClass.MEDIUM
            else -> ScreenClass.EXPANDED
        }

        when (screenClass) {
            ScreenClass.COMPACT_SMALL -> AppWindowSpec(
                widthDp = widthDp,
                heightDp = heightDp,
                screenClass = screenClass,
                isLandscape = isLandscape,
                isSmallPhone = true,
                horizontalPadding = 12.dp,
                verticalPadding = 16.dp,
                cardPadding = 14.dp,
                sectionSpacing = 10.dp,
                maxContentWidth = Dp.Unspecified,
                balanceFontSize = 24.sp,
                incomeFontSize = 22.sp,
                codeFontSize = 25.sp,
                tabFontSize = 11.sp,
                buttonHeight = 48.dp
            )

            ScreenClass.COMPACT -> AppWindowSpec(
                widthDp = widthDp,
                heightDp = heightDp,
                screenClass = screenClass,
                isLandscape = isLandscape,
                isSmallPhone = false,
                horizontalPadding = 16.dp,
                verticalPadding = 24.dp,
                cardPadding = 18.dp,
                sectionSpacing = 12.dp,
                maxContentWidth = Dp.Unspecified,
                balanceFontSize = 29.sp,
                incomeFontSize = 25.sp,
                codeFontSize = 30.sp,
                tabFontSize = 13.sp,
                buttonHeight = 54.dp
            )

            ScreenClass.MEDIUM -> AppWindowSpec(
                widthDp = widthDp,
                heightDp = heightDp,
                screenClass = screenClass,
                isLandscape = isLandscape,
                isSmallPhone = false,
                horizontalPadding = 24.dp,
                verticalPadding = 28.dp,
                cardPadding = 22.dp,
                sectionSpacing = 14.dp,
                maxContentWidth = 640.dp,
                balanceFontSize = 32.sp,
                incomeFontSize = 28.sp,
                codeFontSize = 34.sp,
                tabFontSize = 14.sp,
                buttonHeight = 56.dp
            )

            ScreenClass.EXPANDED -> AppWindowSpec(
                widthDp = widthDp,
                heightDp = heightDp,
                screenClass = screenClass,
                isLandscape = isLandscape,
                isSmallPhone = false,
                horizontalPadding = 32.dp,
                verticalPadding = 32.dp,
                cardPadding = 24.dp,
                sectionSpacing = 16.dp,
                maxContentWidth = 840.dp,
                balanceFontSize = 34.sp,
                incomeFontSize = 30.sp,
                codeFontSize = 36.sp,
                tabFontSize = 15.sp,
                buttonHeight = 58.dp
            )
        }
    }

    CompositionLocalProvider(LocalAppWindowSpec provides spec) {
        content()
    }
}
`,
  },
  {
    id: 'ic-launcher-bg',
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    name: 'ic_launcher_background.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary: 'Fundo azul marinho (#0B1526) do ícone adaptativo Android do app Minha Contabilidade.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0B1526"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    id: 'ic-launcher-fg',
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    name: 'ic_launcher_foreground.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary: 'Vetor adaptativo do ícone: carteira geométrica com barras de crescimento em verde esmeralda e check dourado.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Carteira base branca -->
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M34,38h36c2.2,0 4,1.8 4,4v28c0,2.2 -1.8,4 -4,4H34c-2.2,0 -4,-1.8 -4,-4V42c0,-2.2 1.8,-4 4,-4z" />

    <!-- Aba superior verde esmeralda -->
    <path
        android:fillColor="#22C55E"
        android:pathData="M48,34h10c1.1,0 2,0.9 2,2v8h-14v-8c0,-1.1 0.9,-2 2,-2z" />
    <path
        android:fillColor="#0B1526"
        android:pathData="M53,39m-1.5,0a1.5,1.5 0,1 1,3 0a1.5,1.5 0,1 1,-3 0" />

    <!-- Colunas de contabilidade em verde esmeralda -->
    <path
        android:fillColor="#22C55E"
        android:pathData="M40,56h6v18h-6z" />
    <path
        android:fillColor="#22C55E"
        android:pathData="M54,48h6v26h-6z" />
    <path
        android:fillColor="#16A34A"
        android:pathData="M68,42h6v32h-6z" />

    <!-- Linha diagonal de crescimento -->
    <path
        android:fillColor="#22C55E"
        android:pathData="M30,63l19,-10l23,-14l2,3.5l-23,14l-19,10z" />

    <!-- Fecho lateral da carteira -->
    <path
        android:fillColor="#0B1526"
        android:pathData="M61,57h15v10h-15c-2.8,0 -5,-2.2 -5,-5s2.2,-5 5,-5z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M62,59h14v6h-14c-1.7,0 -3,-1.3 -3,-3s1.3,-3 3,-3z" />

    <!-- Check dourado de saldo positivo -->
    <path
        android:strokeColor="#FACC15"
        android:strokeWidth="2.8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M64,31l3.5,3.5l7,-7" />
</vector>
`,
  },
  {
    id: 'ic-launcher-anydpi',
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    name: 'ic_launcher.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary: 'Definição oficial do ícone adaptativo quadrado para Android 8.0 a 15+.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    id: 'ic-launcher-round-anydpi',
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    name: 'ic_launcher_round.xml',
    group: 'Manifest & Resources',
    language: 'xml',
    summary: 'Definição oficial do ícone adaptativo circular para Android 8.0 a 15+.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    id: 'github-workflow-apk',
    path: '.github/workflows/build-apk.yml',
    name: 'build-apk.yml',
    group: 'GitHub Actions & Docs',
    language: 'yaml',
    summary:
      'Compila o APK automaticamente ao enviar o código para o GitHub (mesmo se estiver em subpasta), salva nos Artifacts por 90 dias e publica download direto em Releases.',
    content: `name: Gerar APK - Minha Contabilidade

on:
  push:
    branches:
      - main
      - master
    tags:
      - "v*"
  pull_request:
    branches:
      - main
      - master
  workflow_dispatch:

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: write

jobs:
  build-apk:
    name: Compilar APK Android
    runs-on: ubuntu-latest

    steps:
      - name: Baixar código do repositório
        uses: actions/checkout@v4

      - name: Localizar pasta do projeto Android
        id: locate
        run: |
          if [ -f "settings.gradle.kts" ]; then
            echo "project_dir=." >> "$GITHUB_OUTPUT"
          else
            FOUND="$(find . -maxdepth 3 -name "settings.gradle.kts" -print -quit)"
            if [ -z "$FOUND" ]; then
              echo "ERRO: settings.gradle.kts não encontrado no repositório."
              exit 1
            fi
            DIR="$(dirname "$FOUND")"
            echo "project_dir=$DIR" >> "$GITHUB_OUTPUT"
          fi
          echo "Projeto Android detectado em: $(cat "$GITHUB_OUTPUT")"

      - name: Configurar Java 17 (Temurin)
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Configurar Android SDK (API 35)
        uses: android-actions/setup-android@v3

      - name: Instalar plataforma Android 35 e ferramentas
        run: |
          yes | sdkmanager --licenses > /dev/null || true
          sdkmanager "platform-tools" "platforms;android-35" "build-tools;35.0.0"

      - name: Configurar Gradle 8.10.2
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.10.2"

      - name: Compilar APK Debug
        working-directory: \${{ steps.locate.outputs.project_dir }}
        run: |
          if [ -f "./gradlew" ]; then
            chmod +x ./gradlew
            ./gradlew assembleDebug --no-daemon --stacktrace
          else
            gradle assembleDebug --no-daemon --stacktrace
          fi

      - name: Preparar APK e checksum SHA-256
        run: |
          rm -rf dist-apk
          mkdir -p dist-apk
          cp "\${{ steps.locate.outputs.project_dir }}"/app/build/outputs/apk/debug/*.apk dist-apk/
          (cd dist-apk && sha256sum *.apk > SHA256SUMS.txt)
          ls -lh dist-apk/
          cat dist-apk/SHA256SUMS.txt

      - name: Disponibilizar APK nos Artifacts (90 dias)
        uses: actions/upload-artifact@v4
        with:
          name: Minha-Contabilidade-APK
          path: |
            dist-apk/*.apk
            dist-apk/SHA256SUMS.txt
          retention-days: 90
          if-no-files-found: error

      - name: Publicar APK mais recente na aba Releases (push em main/master)
        if: github.event_name == 'push' && !startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          tag_name: latest
          name: "Minha Contabilidade - Último APK"
          body: |
            APK compilado automaticamente pelo GitHub Actions.
            Baixe o arquivo \`.apk\` abaixo diretamente no celular para instalar.
          make_latest: "true"
          files: |
            dist-apk/*.apk
            dist-apk/SHA256SUMS.txt

      - name: Publicar Release versionada (quando subir tag v*)
        if: startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          files: |
            dist-apk/*.apk
            dist-apk/SHA256SUMS.txt
          generate_release_notes: true
`,
  },
  {
    id: 'android-gitignore',
    path: '.gitignore',
    name: '.gitignore',
    group: 'GitHub Actions & Docs',
    language: 'properties',
    summary: 'Evita enviar arquivos temporários de build e cache do Android Studio para o GitHub.',
    content: `*.iml
.gradle/
/local.properties
/.idea/
.DS_Store
/build/
app/build/
/captures/
.externalNativeBuild/
.cxx/
*.keystore
*.jks
`,
  },
  {
    id: 'android-readme',
    path: 'README.md',
    name: 'README.md',
    group: 'GitHub Actions & Docs',
    language: 'markdown',
    summary: 'Guia rápido em português para subir no GitHub e baixar o APK gerado automaticamente.',
    content: `# Minha Contabilidade (Android Nativo Offline)

Aplicativo Android 100% nativo em **Kotlin + Jetpack Compose** (\`minSdk 24\`, \`targetSdk 35\`), 100% offline, com:

- Bloqueio de licença offline por hardware (\`ANDROID_ID\` + SHA-256 + \`HmacSHA256\`)
- Painel administrativo oculto (5 toques rápidos em \`Ativação Necessária\`)
- Cofres isolados **Empresa** e **Pessoal** + **Orçamento** (Renda Mensal, Contas do Mês, Fundo de Emergência e Metas com saldo atualizado)
- Perfil personalizável (ex: *Contabilidade Família Roque*)
- Navegação mensal, busca em tempo real, filtros rápidos (Todos, Entradas, Saídas, Fiado) e edição completa de lançamentos
- Backup e restauração 100% offline (\`.json\`) e exportação de planilha Excel (\`.csv\` UTF-8) via Android SAF
- Extrato mensal e comprovantes prontos para enviar no WhatsApp
- Licença validada na inicialização via HMAC-SHA256, barras escuras nativas e regras R8/ProGuard para release
- Layout responsivo automático (\`ResponsiveLayout.kt\`) para celulares pequenos, padrão, dobráveis e tablets
- Ícone adaptativo oficial + ícones PNG em \`mipmap-*\`

## Como gerar o APK automaticamente no GitHub

1. Crie um repositório no GitHub (público ou privado).
2. Baixe o ZIP no painel **Administrador → Baixar Projeto .ZIP** e extraia a pasta \`MinhaContabilidade\`.
3. Envie **todo o conteúdo** dessa pasta para a branch \`main\` — atenção para incluir a pasta oculta \`.github/workflows/build-apk.yml\` (se usar o site do GitHub, prefira **GitHub Desktop** ou \`git push\` para não pular arquivos ocultos).
4. Assim que o envio terminar, a aba **Actions** iniciará automaticamente o workflow **Gerar APK - Minha Contabilidade** (cerca de 2 a 4 minutos).
5. Ao concluir, você pode baixar o APK pronto de duas formas:
   - **Link direto para o celular:** aba **Releases → Minha Contabilidade - Último APK** (\`Minha-Contabilidade-v1.0.0-debug.apk\`).
   - **Pelos Artifacts:** aba **Actions → última execução → Minha-Contabilidade-APK** (fica salvo por 90 dias, junto com \`SHA256SUMS.txt\`).
6. *(Opcional)* Ao criar uma tag como \`v1.0.0\`, o GitHub também publica uma **Release versionada** automaticamente.
`,
  },
];

export const FILE_GROUPS: AndroidSourceFile['group'][] = [
  'Kotlin Core & Data',
  'Kotlin UI & Theme',
  'Manifest & Resources',
  'Gradle Scripts',
  'GitHub Actions & Docs',
];

