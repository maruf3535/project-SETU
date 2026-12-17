// Push notification texts, in both languages. Each person gets them in the language their browser chose.
const tk = (n) => `৳${Number(n).toLocaleString('en-IN')}`
const titleOf = (value, lang) => (typeof value === 'string' ? value : (value?.[lang] ?? value?.en ?? ''))
const two = (en, bn) => ({ en, bn })

export const msg = {
  idSent: (name) => two({ title: 'New ID to verify', body: `${name} sent an ID for review.` }, { title: 'যাচাইয়ের জন্য নতুন আইডি', body: `${name} একটি আইডি পাঠিয়েছেন।` }),
  idApproved: () =>
    two({ title: 'You are verified', body: 'Your ID was approved. Open Setu to enter your portal.' }, { title: 'আপনি যাচাইকৃত', body: 'আপনার আইডি অনুমোদিত হয়েছে। পোর্টালে যেতে সেতু খুলুন।' }),
  idRejected: (reason) => two({ title: 'Your ID was not accepted', body: reason }, { title: 'আপনার আইডি গ্রহণ করা হয়নি', body: reason }),

  challengeSent: (org, t) => two({ title: 'Challenge to review', body: `${org}: ${titleOf(t, 'en')}` }, { title: 'পর্যালোচনার জন্য চ্যালেঞ্জ', body: `${org}: ${titleOf(t, 'bn')}` }),
  challengeLive: (t) => two({ title: 'Your challenge is live', body: `Students can now apply to “${titleOf(t, 'en')}”.` }, { title: 'আপনার চ্যালেঞ্জ চালু হয়েছে', body: `শিক্ষার্থীরা এখন “${titleOf(t, 'bn')}”-এ আবেদন করতে পারবে।` }),
  challengeReturned: (note) => two({ title: 'Challenge sent back', body: note }, { title: 'চ্যালেঞ্জ ফেরত পাঠানো হয়েছে', body: note }),
  applied: (name, t) => two({ title: 'New applicant', body: `${name} applied to “${titleOf(t, 'en')}”.` }, { title: 'নতুন আবেদন', body: `${name} “${titleOf(t, 'bn')}”-এ আবেদন করেছেন।` }),
  invited: (org, t) => two({ title: 'You are invited', body: `${org} invited you to “${titleOf(t, 'en')}”.` }, { title: 'আপনাকে আমন্ত্রণ জানানো হয়েছে', body: `${org} আপনাকে “${titleOf(t, 'bn')}”-এ আমন্ত্রণ জানিয়েছে।` }),
  assigned: (org, t) => two({ title: 'The challenge is yours', body: `${org} picked you for “${titleOf(t, 'en')}”.` }, { title: 'চ্যালেঞ্জটি আপনার', body: `${org} “${titleOf(t, 'bn')}”-এর জন্য আপনাকে বেছে নিয়েছে।` }),
  submitted: (name, t) => two({ title: 'Work submitted', body: `${name} submitted “${titleOf(t, 'en')}”.` }, { title: 'কাজ জমা হয়েছে', body: `${name} “${titleOf(t, 'bn')}” জমা দিয়েছেন।` }),
  revise: (note) => two({ title: 'Changes requested', body: note }, { title: 'পরিবর্তন চাওয়া হয়েছে', body: note }),
  paid: (amount, t) => two({ title: 'You were paid', body: `${tk(amount)} for “${titleOf(t, 'en')}”.` }, { title: 'আপনি পেমেন্ট পেয়েছেন', body: `“${titleOf(t, 'bn')}”-এর জন্য ${tk(amount)}।` }),

  noteSent: (name, t) => two({ title: 'Note to review', body: `${name}: ${t}` }, { title: 'পর্যালোচনার জন্য নোট', body: `${name}: ${t}` }),
  noteLive: (t, points) => two({ title: 'Your note is live', body: `“${t}” is public now. +${points} points.` }, { title: 'আপনার নোট প্রকাশিত হয়েছে', body: `“${t}” এখন সবার জন্য। +${points} পয়েন্ট।` }),
  noteReturned: (note) => two({ title: 'Note sent back', body: note }, { title: 'নোট ফেরত পাঠানো হয়েছে', body: note }),
  commented: (name, t) => two({ title: 'New comment on your note', body: `${name} commented on “${titleOf(t, 'en')}”.` }, { title: 'আপনার নোটে নতুন মন্তব্য', body: `${name} “${titleOf(t, 'bn')}” নোটে মন্তব্য করেছেন।` }),
  commentReported: (t) => two({ title: 'Comment reported', body: `On the note “${titleOf(t, 'en')}”.` }, { title: 'একটি মন্তব্য রিপোর্ট হয়েছে', body: `“${titleOf(t, 'bn')}” নোটে।` }),
}
