/**
 * The two WhatsApp messages of Login Help. Keep the texts the same as the Flutter app's
 * login_help_messages.dart.
 *
 * The second one is only for dropshippers: only their password can be reset here. The password is
 * known only right after a reset.
 */
export const loginHelpMessages = (person, password = "") => {
  const name = (person?.name || "").trim() || "ভাই";
  const messages = [
    {
      title: "লগইন সাহায্য",
      subtitle: "লগইন করতে পারছেন না",
      body: [
        `আসসালামু আলাইকুম ${name}!`,
        "",
        "আমরা দেখলাম আপনি ResellerBrain-এ লগইন করার চেষ্টা করেছেন, কিন্তু পাসওয়ার্ড না মেলায় লগইন হয়নি।",
        "",
        "আমরা কি আপনাকে সাহায্য করব, নাকি আপনার পাসওয়ার্ড রিসেট করে দেব?",
        "",
        "নিজে রিসেট করতে চাইলে এই লিংকে যান:",
        "👉 https://resellerbrain.com/forgot-password",
        "",
        "ধন্যবাদ,",
        "Admin, ResellerBrain Team",
      ].join("\n"),
    },
  ];
  if (person?.user_type === "dropshipper") {
    messages.push({
      title: "নতুন পাসওয়ার্ড",
      subtitle: "পাসওয়ার্ড বদলানোর পর",
      password,
      body: [
        `আসসালামু আলাইকুম ${name}!`,
        "",
        "আপনার ResellerBrain পাসওয়ার্ড পরিবর্তন করে দেওয়া হয়েছে।",
        "",
        "🔗 লগইন: https://resellerbrain.com/login",
        person.email ? `📧 ইমেইল: ${person.email}` : `📱 ফোন: ${person.phone || ""}`,
        `🔑 পাসওয়ার্ড: ${password}`,
        "",
        "লগইন করে পাসওয়ার্ডটি বদলে নিন।",
        "",
        "ধন্যবাদ,",
        "Admin, ResellerBrain Team",
      ].join("\n"),
    });
  }
  return messages;
};

/** A "new password" message whose password is still empty. */
export const needsPassword = (text) => /পাসওয়ার্ড:[ \t]*(\n|$)/.test(text);

/** The text as it goes to the message history: the password is never saved. */
export const withoutPassword = (text, password) => {
  const masked = text.replace(/(পাসওয়ার্ড:)[^\n]*/g, "$1 ••••");
  return password ? masked.split(password).join("••••") : masked;
};
