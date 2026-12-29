/**
 * What the child's friend says, by what just happened in the app. The app picks
 * a line that has not been heard lately (src/lib/chatter.mjs), so every
 * situation needs a few. Each text is recorded: see scripts/build-audio.mjs.
 * Write as people really speak to a small child (អត់, អី, ហ្នឹង, ណា, "អូន"), with
 * full stops: exclamation marks make KiriTTS squeal.
 * `chat` and `play` are separate sound files, so a game loads only what it needs.
 */
const chat = {
  // Opening the app
  morning: [
    ["អរុណសួស្តីអូន យប់មិញគេងលក់ស្រួលអត់?", "Good morning! Did you sleep well last night?"],
    ["ភ្ញាក់ហើយហ្នឹង តោះ មកលេងជាមួយគ្នា។", "You’re up! Come, let’s play together."],
  ],
  day: [
    ["សួស្តីអូន ញ៉ាំបាយហើយនៅ?", "Hello! Have you eaten yet?"],
    ["មកដល់ហើយហ្នឹង ថ្ងៃនេះចង់លេងអីដែរ?", "There you are! What do you feel like playing today?"],
  ],
  evening: [
    ["សាយណ្ហសួស្តីអូន ថ្ងៃនេះសប្បាយអត់?", "Good evening! Was today fun?"],
    ["ល្ងាចហើយ តោះអានរឿងមួយលេងសិន។", "It’s evening. Let’s read a story for fun."],
  ],
  night: [
    ["យប់ហើយណា អានតែរឿងមួយទៀត ហើយចូលគេងណា។", "It’s late. Just one more story, then off to bed."],
    ["ងងុយគេងហើយនៅ? តោះអានរឿងខ្លីមួយសិន។", "Sleepy yet? Let’s read a short story first."],
  ],
  again: [
    ["អូ មកវិញហើយហ្នឹង តោះលេងបន្តទៀត។", "Oh, you’re back! Let’s play some more."],
    ["មកវិញលឿនម្ល៉េះ ចង់លេងទៀតមែនអត់?", "Back so soon! You want to play more, don’t you?"],
  ],
  away: [
    ["បាត់មុខយូរម្ល៉េះ នឹកណាស់ដឹងអត់?", "You were gone so long! I missed you, you know."],
    ["អូ មកវិញហើយ ប៉ុន្មានថ្ងៃនេះទៅណាមក?", "Oh, you’re back! Where have you been these days?"],
  ],
  streak: [
    ["មករៀនរាល់ថ្ងៃអញ្ចឹង ពូកែមែនទែន។", "Coming every day like this, that’s really great."],
    ["ថ្ងៃនេះក៏មកទៀត ឧស្សាហ៍ណាស់អូន។", "Here again today! You work so hard."],
  ],
  meet: [
    ["សួស្តីអូន ចាប់ពីថ្ងៃនេះ យើងធ្វើមិត្តនឹងគ្នាណា។", "Hello! From today, let’s be friends."],
    ["អរគុណដែលរើសយកខ្ញុំ តោះ ទៅលេងជាមួយគ្នា។", "Thanks for picking me. Come, let’s play."],
  ],

  // On the home page
  resume: [
    ["មានសៀវភៅមួយ អានអត់ទាន់ចប់ទេ តោះអានបន្ត។", "There’s a book we haven’t finished. Let’s go on."],
    ["ចង់ដឹងអត់ ទំព័របន្ទាប់មានអី?", "Want to know what’s on the next page?"],
  ],
  review: [
    ["ពាក្យដែលរៀនហើយហ្នឹង នៅចាំអត់? តោះសាកមើល។", "Those words we learned, do you still know them? Let’s see."],
  ],
  idle: [
    ["កំពុងគិតអីហ្នឹង? សាកចុចរូបណាមួយមើល។", "What are you thinking about? Try tapping a picture."],
    ["មិនដឹងលេងអីមែនអត់? តោះលេងល្បែងមួយសិន។", "Not sure what to play? Let’s play a game."],
    ["ចង់ស្តាប់រឿងអត់? រើសមួយមក ខ្ញុំអានឱ្យស្តាប់។", "Want to hear a story? Pick one and I’ll read it to you."],
  ],
  poke: [
    ["ហាហា កុំចុចអញ្ចឹង រសើបណាស់។", "Haha, don’t poke me like that, it tickles!"],
    ["ខ្ញុំចូលចិត្តអានសៀវភៅណាស់ ចុះអូនវិញ?", "I really like reading. How about you?"],
    ["ដឹងអត់ ដំរីវាប្រើប្រមោយបូមទឹកផឹក។", "Did you know? Elephants suck up water with their trunks to drink."],
    ["អណ្តើកវាដើរយឺតមែន តែវាមិនដែលបោះបង់ទេ។", "Turtles are slow, it’s true, but they never give up."],
    ["ថ្ងៃនេះសប្បាយណាស់ ព្រោះបានលេងជាមួយអូន។", "Today is so much fun, because I get to play with you."],
    ["អូនចេះច្រៀងអត់? ច្រៀងឱ្យខ្ញុំស្តាប់មួយបទមើល។", "Can you sing? Sing me a song!"],
    ["ហៅខ្ញុំមានការអី? ចង់លេងមែនអត់?", "You called? You want to play, don’t you?"],
  ],
  favorite: [
    ["មែនហើយ ខ្ញុំក៏ចូលចិត្តមួយហ្នឹងដែរ។", "Yes, I like that one too."],
    ["ទុកឱ្យហើយណា ចាំរកមើលនៅទំព័រដើម។", "I’ve kept it for you. Look for it on the home page."],
  ],
  lightsOff: [
    ["បិទភ្លើងហើយណា និយាយតិចៗ យប់ហើយ។", "Lights off. Talk softly, it’s night."],
  ],
  lightsOn: [
    ["បើកភ្លើងវិញហើយ មើលឃើញច្បាស់ហើយណា។", "Lights on again. Now we can see."],
  ],
  rewards: [
    ["មើលនេះ រង្វាន់របស់អូនទាំងអស់ហ្នឹង។", "Look, these are all your prizes."],
    ["ឃើញអត់ អូនរៀនបានច្រើនណាស់ហើយ។", "See? You’ve learned so much already."],
  ],
  locked: [
    ["មិត្តមួយហ្នឹងអត់ទាន់មកទេ រកកាក់បន្តិចទៀតណា។", "This friend isn’t here yet. Just a few more coins."],
    ["ចាំបន្តិចទៀតណា លេងយកកាក់សិន។", "Wait a little longer. Play for some coins first."],
  ],
  unlocked: [
    ["អូនមានមិត្តថ្មីមួយទៀតហើយ ទៅមើលគេទៅ។", "You have another new friend! Go and see."],
  ],

  // Opening a book
  open: [
    ["តោះបើកមើលជាមួយគ្នា ថាមានអីខ្លះ។", "Let’s open it together and see what’s inside."],
    ["សៀវភៅនេះ មើលទៅគួរឱ្យចង់អានណាស់។", "This book looks really good."],
  ],
  "open-stories": [
    ["អង្គុយឱ្យស្រួលសិន ហើយចាំស្តាប់ណា។", "Get comfortable first, then listen."],
    ["រឿងនេះខ្ញុំចូលចិត្តណាស់ ចាំស្តាប់ណា។", "I really like this story. Listen!"],
  ],
  "open-letters": [
    ["អានតាមខ្ញុំឱ្យឮៗណា កុំអៀន។", "Read after me, nice and loud. Don’t be shy."],
    ["អក្សរណាខ្លះដែលអូនស្គាល់ហើយ?", "Which letters do you know already?"],
  ],
  "open-animals": [
    ["អូនចូលចិត្តសត្វអីជាងគេ?", "Which animal do you like best?"],
  ],
  "open-food": [
    ["និយាយពីរឿងញ៉ាំ ឃ្លានបាយតែម្តង។", "All this talk of food is making me hungry."],
    ["មួយណាដែលអូនចូលចិត្តញ៉ាំជាងគេ?", "Which one do you like to eat best?"],
  ],
  "open-numbers": [
    ["តោះរាប់ជាមួយគ្នា មួយ ពីរ បី។", "Let’s count together. One, two, three."],
  ],
  "open-colors": [
    ["មើលជុំវិញខ្លួនមើល ឃើញពណ៌អីខ្លះ?", "Look around you. Which colors can you see?"],
  ],
  "open-body": [
    ["ខ្ញុំនិយាយមួយណា អូនចង្អុលមួយហ្នឹងណា។", "Whichever one I say, you point to it."],
  ],
  "open-feelings": [
    ["ថ្ងៃនេះអូនម៉េចដែរ សប្បាយចិត្តអត់?", "How are you today? Are you happy?"],
  ],
  "open-family": [
    ["នៅផ្ទះ អូននៅជាមួយអ្នកណាខ្លះ?", "Who do you live with at home?"],
  ],
  "open-jobs": [
    ["ធំឡើង អូនចង់ធ្វើអី?", "What do you want to be when you grow up?"],
  ],
  "open-vehicles": [
    ["បើមានឡានមួយ អូនចង់ជិះទៅណា?", "If you had a car, where would you go?"],
  ],
  "open-instruments": [
    ["អូនធ្លាប់ឮភ្លេងខ្មែរអត់?", "Have you ever heard Khmer music?"],
  ],
  "open-solar-system": [
    ["ពេលយប់ អូនធ្លាប់មើលផ្កាយអត់?", "Have you ever looked at the stars at night?"],
  ],
  finished: [
    ["ចប់ហើយ ម៉េចដែរ រឿងហ្នឹងល្អអត់?", "The end. So, was it a good story?"],
    ["ចង់ស្តាប់រឿងមួយទៀតអត់?", "Want to hear another story?"],
    ["អូនចូលចិត្តត្រង់ណាជាងគេ?", "Which part did you like best?"],
  ],
  finishedWords: [
    ["អានចប់អស់ហើយ តោះសាកលេងល្បែងម្តង។", "All read. Now let’s try the game."],
    ["ចាំបានប៉ុន្មានពាក្យហើយ? តោះសាកមើល។", "How many words do you know now? Let’s see."],
  ],
};

const play = {
  // Answers
  start: [
    ["ស្តាប់ឱ្យច្បាស់ណា ហើយរើសមួយដែលត្រូវ។", "Listen carefully, then pick the right one."],
    ["ត្រៀមខ្លួនហើយនៅ? តោះចាប់ផ្តើម។", "Are you ready? Let’s start."],
  ],
  right: [
    ["ត្រូវហើយអូន។", "That’s right."],
    ["ហ្នឹងហើយ ត្រូវហើយ។", "That’s it, you got it."],
    ["ពូកែណាស់អូន។", "You’re so good at this."],
    ["ឃើញហើយ មួយហ្នឹងឯង។", "You found it, that’s the one."],
    ["ត្រូវមែន ឆ្លាតណាស់។", "Right indeed, so clever."],
    ["អូនស្តាប់បានច្បាស់មែន។", "You really listened well."],
    ["ល្អណាស់អូន។", "Very good."],
    ["មែនហើយ អូនចេះហើយ។", "Yes, you know this one."],
  ],
  fast: [
    ["អូហូ លឿនម្ល៉េះ។", "Oho, that was fast!"],
    ["ខ្ញុំគិតមិនទាន់ផង អូនរកឃើញបាត់។", "I was still thinking and you’d already found it!"],
  ],
  three: [
    ["ត្រូវបីដងជាប់គ្នាហើយណា។", "That’s three in a row."],
  ],
  five: [
    ["ប្រាំដងជាប់គ្នាហើយ ពូកែមែនទែន។", "Five in a row, really great."],
  ],
  recovered: [
    ["ឃើញអត់ សាកម្តងទៀតទៅ ក៏ត្រូវដែរ។", "See? You tried again and got it."],
    ["ហ្នឹងហើយ អត់បោះបង់អញ្ចឹង ល្អណាស់។", "That’s it. Not giving up like that is very good."],
    ["ត្រូវហើយ លើកក្រោយច្បាស់ជាចាំ។", "Right! Next time you’ll surely remember."],
  ],
  wrong: [
    ["អត់ទាន់ត្រូវទេ សាកម្តងទៀតមើល។", "Not quite. Try again."],
    ["ជិតត្រូវហើយ ស្តាប់ម្តងទៀតណា។", "Nearly. Listen once more."],
    ["អត់មែនមួយហ្នឹងទេ រកមួយទៀតមើល។", "Not that one. Look for another."],
    ["អត់អីទេ ខ្ញុំក៏ធ្លាប់ច្រឡំដែរ។", "That’s all right. I get mixed up too."],
  ],
  twoLeft: [
    ["នៅសល់តែពីរទេ មួយណាទៅ?", "Only two left. Which one is it?"],
  ],
  oneLeft: [
    ["នៅសល់តែមួយហ្នឹងហើយ ចុចទៅ។", "Only this one left. Go on, tap it."],
  ],
  waiting: [
    ["អត់បាច់ប្រញាប់ទេ ស្តាប់ម្តងទៀតណា។", "No need to hurry. Listen once more."],
    ["ចាំខ្ញុំអានឱ្យស្តាប់ម្តងទៀត។", "Let me read it to you again."],
  ],
  perfect: [
    ["ត្រូវទាំងអស់តែម្តង ពូកែមែនទែនអូន។", "Every single one right! That’s really great."],
    ["អត់ខុសមួយសោះ អស្ចារ្យមែន។", "Not one mistake. Amazing."],
  ],
  good: [
    ["លេងបានល្អណាស់ កាក់ហ្នឹងរបស់អូនណា។", "Well played. These coins are yours."],
    ["ពូកែហើយ ចង់លេងម្តងទៀតអត់?", "Well done. Want to play again?"],
    ["ចប់ហើយ អូនធ្វើបានល្អណាស់។", "All done. You did very well."],
  ],
  hard: [
    ["មួយហ្នឹងពិបាកបន្តិចមែន តែអូនខំណាស់។", "That one was a bit hard, but you tried so hard."],
    ["អត់អីទេ រៀនបន្តិចម្តងៗ គង់តែចេះ។", "That’s all right. Little by little, you’ll get there."],
  ],

  // Writing: the lines above that also suit a drawing, so they need no new recording
  startWriting: [
    ["ត្រៀមខ្លួនហើយនៅ? តោះចាប់ផ្តើម។", "Are you ready? Let’s start."],
  ],
  rightWriting: [
    ["ត្រូវហើយអូន។", "That’s right."],
    ["ហ្នឹងហើយ ត្រូវហើយ។", "That’s it, you got it."],
    ["ពូកែណាស់អូន។", "You’re so good at this."],
    ["ល្អណាស់អូន។", "Very good."],
    ["មែនហើយ អូនចេះហើយ។", "Yes, you know this one."],
  ],
  wrongWriting: [
    ["អត់ទាន់ត្រូវទេ សាកម្តងទៀតមើល។", "Not quite. Try again."],
    ["អត់អីទេ ខ្ញុំក៏ធ្លាប់ច្រឡំដែរ។", "That’s all right. I get mixed up too."],
  ],

  // Flashcards
  sayIt: [
    ["និយាយឱ្យឮៗសិន ហើយចាំចុចលើកាតណា។", "Say it out loud first, then tap the card."],
    ["ប្រាប់ខ្ញុំមើល នេះហៅថាអី?", "Tell me, what is this called?"],
  ],
  notYet: [
    ["អត់អីទេ បន្តិចទៀតជួបវាម្តងទៀត។", "That’s all right. We’ll meet it again soon."],
    ["មិនទាន់ចាំក៏អត់អីដែរ រៀនបន្តិចម្តងៗ។", "It’s fine if you don’t know it yet. Little by little."],
  ],
};

export const talk = { ...chat, ...play };
export const talkFiles = { chat, play };
