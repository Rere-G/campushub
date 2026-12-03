// Stage 19 word lists. Keys are grouped by screen. Myanmar is Unicode
// (not Zawgyi). Add every new key to BOTH lists; `npm run check:i18n`
// lists anything missing. "{name}" marks a value filled in by the app.
export const STRINGS = {
  en: {
    // Language switch
    "lang.label": "Language",
    "lang.hello": "Hello!",

    // Shared
    "common.or": "or",
    "common.email": "Email",
    "common.password": "Password",
    "common.google": "Continue with Google",
    "common.signingIn": "Signing in…",
    "common.showPassword": "Show password",
    "common.hidePassword": "Hide password",

    // Log in
    "login.pageTitle": "Log in",
    "login.tagline": "Sign in and enter your campus marketplace universe.",
    "login.kicker": "Welcome back",
    "login.title": "Login",
    "login.emailPh": "Enter your email",
    "login.passwordPh": "Enter your password",
    "login.submit": "Sign In",
    "login.forgot": "Forgot password?",
    "login.noAccount": "Don’t have an account?",
    "login.createOne": "Create one",
    "login.success": "Login successful. Redirecting…",

    // Sign up
    "signup.pageTitle": "Sign up",
    "signup.tagline": "Create your account and join your campus marketplace universe.",
    "signup.kicker": "New account",
    "signup.title": "Sign Up",
    "signup.username": "Username",
    "signup.confirm": "Confirm Password",
    "signup.submit": "Create Account",
    "signup.creating": "Creating account…",
    "signup.haveAccount": "Already have an account?",
    "signup.signIn": "Sign in",
    "signup.needUsername": "Please enter a username.",
    "signup.mismatch": "Passwords do not match.",
    "signup.success": "Account created successfully!",

    // Sign-in errors (Firebase error codes turned into plain words)
    "auth.err.notAllowed": "{provider} sign-in isn’t available yet. Try another option for now.",
    "auth.err.otherMethod": "You already have an account with this email. Sign in with your password instead.",
    "auth.err.popupBlocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
    "auth.err.wrong": "Wrong email or password.",
    "auth.err.tooMany": "Too many attempts. Wait a few minutes and try again.",
    "auth.err.emailInUse": "An account with this email already exists. Log in instead.",
    "auth.err.weakPassword": "Use a password with at least 6 characters.",
    "auth.err.invalidEmail": "That email address doesn’t look right.",
    "auth.err.network": "No internet connection. Check it and try again.",
    "auth.err.generic": "Something went wrong. Please try again.",
  },

  my: {
    "lang.label": "ဘာသာစကား",
    "lang.hello": "မင်္ဂလာပါ!",

    "common.or": "သို့မဟုတ်",
    "common.email": "အီးမေးလ်",
    "common.password": "စကားဝှက်",
    "common.google": "Google ဖြင့် ဆက်လုပ်မည်",
    "common.signingIn": "ဝင်ရောက်နေသည်…",
    "common.showPassword": "စကားဝှက်ကို ပြပါ",
    "common.hidePassword": "စကားဝှက်ကို ဖျောက်ပါ",

    "login.pageTitle": "အကောင့်ဝင်ရန်",
    "login.tagline": "အကောင့်ဝင်ပြီး သင့်ကျောင်း၏ ဈေးကွက်လောကထဲသို့ ဝင်ရောက်လိုက်ပါ။",
    "login.kicker": "ပြန်လည်ကြိုဆိုပါတယ်",
    "login.title": "အကောင့်ဝင်ရန်",
    "login.emailPh": "သင့်အီးမေးလ်ကို ထည့်ပါ",
    "login.passwordPh": "သင့်စကားဝှက်ကို ထည့်ပါ",
    "login.submit": "ဝင်မည်",
    "login.forgot": "စကားဝှက် မေ့နေပါသလား?",
    "login.noAccount": "အကောင့် မရှိသေးဘူးလား?",
    "login.createOne": "အကောင့်ဖွင့်ရန်",
    "login.success": "အောင်မြင်စွာ ဝင်ပြီးပါပြီ။ ဆက်သွားနေသည်…",

    "signup.pageTitle": "အကောင့်ဖွင့်ရန်",
    "signup.tagline": "အကောင့်ဖွင့်ပြီး သင့်ကျောင်း၏ ဈေးကွက်လောကတွင် ပါဝင်လိုက်ပါ။",
    "signup.kicker": "အကောင့်အသစ်",
    "signup.title": "အကောင့်ဖွင့်ရန်",
    "signup.username": "အသုံးပြုသူအမည်",
    "signup.confirm": "စကားဝှက်ကို ထပ်မံရိုက်ထည့်ပါ",
    "signup.submit": "အကောင့်ဖွင့်မည်",
    "signup.creating": "အကောင့်ဖွင့်နေသည်…",
    "signup.haveAccount": "အကောင့် ရှိပြီးသားလား?",
    "signup.signIn": "ဝင်ရန်",
    "signup.needUsername": "အသုံးပြုသူအမည် ထည့်ပါ။",
    "signup.mismatch": "စကားဝှက်များ မတူညီပါ။",
    "signup.success": "အကောင့် အောင်မြင်စွာ ဖွင့်ပြီးပါပြီ!",

    "auth.err.notAllowed": "{provider} ဖြင့် ဝင်ရောက်ခြင်းကို လောလောဆယ် အသုံးမပြုနိုင်သေးပါ။ အခြားနည်းလမ်းဖြင့် စမ်းကြည့်ပါ။",
    "auth.err.otherMethod": "ဤအီးမေးလ်ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်သည်။ စကားဝှက်ဖြင့် ဝင်ပါ။",
    "auth.err.popupBlocked": "သင့်ဘရောက်ဇာက ဝင်ရောက်ရန် ပေါ့ပ်အပ်ကို ပိတ်ထားသည်။ ပေါ့ပ်အပ်ကို ခွင့်ပြုပြီး ထပ်စမ်းပါ။",
    "auth.err.wrong": "အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားနေပါသည်။",
    "auth.err.tooMany": "ကြိုးစားမှု များလွန်းနေပါသည်။ မိနစ်အနည်းငယ် စောင့်ပြီး ထပ်စမ်းပါ။",
    "auth.err.emailInUse": "ဤအီးမေးလ်ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်သည်။ အကောင့်ဝင်ပါ။",
    "auth.err.weakPassword": "စကားဝှက်ကို အနည်းဆုံး စာလုံး 6 လုံး ထားပါ။",
    "auth.err.invalidEmail": "အီးမေးလ်လိပ်စာ မှန်ကန်ပုံ မပေါ်ပါ။",
    "auth.err.network": "အင်တာနက် ချိတ်ဆက်မှု မရှိပါ။ စစ်ဆေးပြီး ထပ်စမ်းပါ။",
    "auth.err.generic": "တစ်ခုခု မှားယွင်းသွားသည်။ ထပ်စမ်းကြည့်ပါ။",
  },
};
