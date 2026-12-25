/**
 * What the child's friend says, by what just happened in the app. The app picks
 * a line that has not been heard lately (src/lib/chatter.mjs), so every
 * situation needs a few. Each text is recorded: see scripts/build-audio.mjs.
 * `chat` and `play` are separate sound files, so a game loads only what it needs.
 */
const chat = {
  // Opening the app
  morning: [["អរុណសួស្តី! គេងលក់ស្រួលទេ?", "Good morning! Did you sleep well?"], ["ព្រះអាទិត្យរះហើយ! តោះលេងជាមួយគ្នា!", "The sun is up! Let’s play together!"]],
  day: [["សួស្តី! ញ៉ាំបាយហើយឬនៅ?", "Hello! Have you eaten yet?"], ["សួស្តី! ថ្ងៃនេះចង់លេងអ្វី?", "Hello! What shall we play today?"]],
  evening: [["សាយណ្ហសួស្តី! ថ្ងៃនេះសប្បាយទេ?", "Good evening! Did you have fun today?"], ["ល្ងាចហើយ! តោះអានរឿងមួយ!", "It’s evening! Let’s read a story!"]],
  night: [["យប់ហើយ! អានរឿងមួយ រួចចូលគេងណា!", "It’s late! One story, then bed!"], ["ខ្ញុំចាប់ផ្តើមងងុយហើយ! ចុះអ្នកវិញ?", "I’m getting sleepy! And you?"]],
  again: [["មកវិញហើយ! តោះលេងទៀត!", "You’re back! Let’s play more!"], ["ខ្ញុំកំពុងរង់ចាំអ្នក!", "I was waiting for you!"]],
  away: [["ខ្ញុំនឹកអ្នកណាស់! ទៅណាមក?", "I missed you! Where have you been?"], ["អូ! មកវិញហើយ! ខ្ញុំសប្បាយចិត្តណាស់!", "Oh! You’re back! I’m so happy!"]],
  streak: [["មកលេងរាល់ថ្ងៃ! ពូកែមែន!", "You come every day! Well done!"], ["ថ្ងៃនេះមកទៀតហើយ! ល្អណាស់!", "Here again today! Lovely!"]],
  meet: [["សួស្តី! ចាប់ពីថ្ងៃនេះ យើងជាមិត្តនឹងគ្នា!", "Hello! From today we are friends!"], ["អរគុណដែលជ្រើសរើសខ្ញុំ! តោះទៅលេង!", "Thank you for choosing me! Let’s play!"]],

  // On the home page
  resume: [["យើងអានមិនទាន់ចប់ទេ! តោះអានបន្ត!", "We haven’t finished our book! Let’s go on!"], ["ចង់ដឹងទេ? ទំព័របន្ទាប់មានអ្វី?", "Want to know what’s on the next page?"]],
  review: [["ពាក្យចាស់ៗ នៅចាំទេ? តោះសាកមើល!", "Do you still know the old words? Let’s see!"]],
  idle: [["កំពុងគិតអ្វី? សាកចុចរូបមួយមើល!", "What are you thinking about? Try a picture!"], ["ខ្ញុំនៅទីនេះណា! តោះលេងល្បែងមួយ!", "I’m right here! Let’s play a game!"], ["ចង់ឮរឿងនិទានទេ? ជ្រើសរើសមួយមើល!", "Want to hear a story? Pick one!"]],
  poke: [
    ["ហាហា! រសើបណាស់!", "Haha! That tickles!"],
    ["ខ្ញុំចូលចិត្តអានសៀវភៅ! ចុះអ្នកវិញ?", "I love books! And you?"],
    ["ដឹងទេ? ដំរីប្រើប្រមោយបូមទឹក!", "Did you know? Elephants suck up water with their trunks!"],
    ["ដឹងទេ? អណ្តើកដើរយឺត តែមិនបោះបង់ទេ!", "Did you know? The turtle is slow, but never gives up!"],
    ["ថ្ងៃនេះខ្ញុំសប្បាយណាស់! ព្រោះមានអ្នក!", "I’m so happy today, because you’re here!"],
    ["តោះច្រៀងជាមួយគ្នា! ឡាឡាឡា!", "Let’s sing together! La la la!"],
    ["ចង់លេងបិទពួនទេ? អត់ទេ! ខ្ញុំធំពេក!", "Hide and seek? No! I’m too big!"],
  ],
  favorite: [["ខ្ញុំក៏ចូលចិត្តដែរ!", "I like that one too!"], ["រក្សាទុកហើយ! រកវានៅទំព័រដើម!", "Saved! Find it on the home page!"]],
  lightsOff: [["ស្ងាត់ៗ! ដល់ម៉ោងគេងហើយ!", "Shh! It’s bedtime!"]],
  lightsOn: [["ភ្លឺហើយ! ភ្ញាក់ឡើង!", "It’s light! Wake up!"]],
  rewards: [["មើល! នេះជារង្វាន់របស់យើង!", "Look! These are our prizes!"], ["រៀនបានច្រើនហើយ! ពូកែណាស់!", "You’ve learned so much! Great!"]],
  locked: [["រកកាក់បន្តិចទៀត! មិត្តនេះនឹងមក!", "A few more coins and this friend will come!"], ["មិនទាន់បានទេ! តោះលេងយកកាក់!", "Not yet! Let’s play for coins!"]],
  unlocked: [["មានមិត្តថ្មីមកលេងហើយ! ទៅមើលទៅ!", "A new friend is here! Go and see!"]],

  // Opening a book
  open: [["តោះមើលទាំងអស់គ្នា! មានអ្វីខ្លះ?", "Let’s look together! What’s inside?"], ["សៀវភៅនេះល្អណាស់! តោះបើកមើល!", "This is a good one! Let’s open it!"]],
  "open-stories": [["អង្គុយឱ្យស្រួល! ត្រៀមស្តាប់ហើយឬនៅ?", "Sit comfortably! Ready to listen?"], ["រឿងនេះខ្ញុំចូលចិត្តណាស់!", "I love this story!"]],
  "open-letters": [["អានតាមខ្ញុំឮៗណា!", "Read after me, nice and loud!"], ["អក្សរខ្មែរស្អាតណាស់! មែនទេ?", "Khmer letters are beautiful, aren’t they?"]],
  "open-animals": [["ចូលចិត្តសត្វអ្វីជាងគេ?", "Which animal do you like best?"]],
  "open-food": [["អូ! ខ្ញុំឃ្លានហើយ!", "Oh! Now I’m hungry!"], ["អ្វីឆ្ងាញ់ជាងគេ?", "What tastes best?"]],
  "open-numbers": [["តោះរាប់ជាមួយគ្នា! មួយ ពីរ បី!", "Let’s count together! One, two, three!"]],
  "open-colors": [["មើលជុំវិញខ្លួន! មានពណ៌អ្វីខ្លះ?", "Look around you! Which colors can you see?"]],
  "open-body": [["ចង្អុលលើខ្លួនឯងតាមខ្ញុំណា!", "Point to yourself along with me!"]],
  "open-feelings": [["ថ្ងៃនេះមានអារម្មណ៍យ៉ាងម៉េច?", "How do you feel today?"]],
  "open-family": [["នៅផ្ទះមានអ្នកណាខ្លះ?", "Who is at home with you?"]],
  "open-jobs": [["ធំឡើងចង់ធ្វើអ្វី?", "What do you want to be when you grow up?"]],
  "open-vehicles": [["ប៊ីបប៊ីប! ចង់ជិះទៅណា?", "Beep beep! Where shall we ride to?"]],
  "open-instruments": [["តោះលេងភ្លេងជាមួយគ្នា!", "Let’s make music together!"]],
  "open-solar-system": [["តោះហោះទៅមើលផ្កាយ!", "Let’s fly to the stars!"]],
  finished: [["ចូលចិត្តរឿងនេះទេ?", "Did you like this story?"], ["ចង់ស្តាប់មួយទៀតទេ?", "Want to hear another one?"], ["ចាំទេ? មានអ្វីកើតឡើងខ្លះ?", "Can you remember what happened?"]],
  finishedWords: [["អានចប់ហើយ! ឥឡូវតោះលេងល្បែង!", "All read! Now let’s play the game!"], ["ចាំបានប៉ុន្មានពាក្យ? តោះសាកមើល!", "How many words do you remember? Let’s see!"]],
};

const play = {
  // Answers
  start: [["ស្តាប់ឱ្យច្បាស់ រួចជ្រើសរើស!", "Listen carefully, then choose!"], ["បើកត្រចៀកធំៗ! ចាប់ផ្តើមហើយ!", "Ears wide open! Here we go!"]],
  right: [["ត្រូវហើយ!", "That’s right!"], ["ពូកែមែន!", "Clever!"], ["ឆ្លាតណាស់!", "So smart!"], ["រកឃើញហើយ!", "You found it!"], ["ត្រចៀកល្អណាស់!", "What good ears!"], ["ហ្នឹងហើយ!", "That’s the one!"], ["អស្ចារ្យ!", "Amazing!"], ["ល្អណាស់!", "Very good!"]],
  fast: [["វ៉ាវ! លឿនណាស់!", "Wow! So fast!"], ["លឿនជាងទន្សាយទៀត!", "Faster than a rabbit!"]],
  three: [["បីដងជាប់គ្នា! អស្ចារ្យមែន!", "Three in a row! Amazing!"]],
  five: [["ប្រាំដងជាប់គ្នា! ពូកែណាស់!", "Five in a row! Brilliant!"]],
  recovered: [["ឃើញទេ? ព្យាយាម គឺធ្វើបាន!", "See? Keep trying and you can do it!"], ["មិនបោះបង់! ល្អណាស់!", "You didn’t give up! Very good!"], ["ឥឡូវចាំហើយ! មែនទេ?", "Now you know it, don’t you?"]],
  wrong: [["សាកម្តងទៀត!", "Try again!"], ["ជិតត្រូវហើយ! ស្តាប់ម្តងទៀត!", "Nearly! Listen again!"], ["អូ! មិនមែនទេ! សាកមួយទៀត!", "Oh, not that one! Try another!"], ["មិនអីទេ! ខ្ញុំក៏ធ្លាប់ច្រឡំដែរ!", "That’s all right! I get mixed up too!"]],
  twoLeft: [["នៅសល់តែពីរទេ! ងាយហើយ!", "Only two left! That’s easy!"]],
  oneLeft: [["នៅសល់តែមួយទេ! មួយណាទៅ?", "Only one left! Which can it be?"]],
  waiting: [["កុំប្រញាប់! ស្តាប់ម្តងទៀតណា!", "No hurry! Listen once more!"], ["ខ្ញុំជួយ! ស្តាប់ឱ្យច្បាស់ណា!", "I’ll help! Listen closely!"]],
  perfect: [["ត្រូវទាំងអស់! ពូកែឥតខ្ចោះ!", "All correct! Perfect!"], ["អូហូ! ត្រូវទាំងអស់តែម្តង!", "Oho! Every single one!"]],
  good: [["លេងបានល្អណាស់! យកកាក់ទៅ!", "Well played! Here are your coins!"], ["ពូកែណាស់! ចង់លេងម្តងទៀតទេ?", "Great! Want to play again?"], ["អបអរសាទរ! យើងធ្វើបានហើយ!", "Congratulations! We did it!"]],
  hard: [["ពិបាកមែន! តែអ្នកមិនបោះបង់ទេ!", "That was hard, but you didn’t give up!"], ["រៀនបន្តិចម្តងៗ! លើកក្រោយកាន់តែពូកែ!", "Little by little! Next time will go even better!"]],

  // Flashcards
  sayIt: [["និយាយឮៗ! រួចចុចលើកាត!", "Say it out loud, then tap the card!"], ["រូបនេះជាអ្វី? ប្រាប់ខ្ញុំមើល!", "What is this? Tell me!"]],
  notYet: [["មិនអីទេ! យើងនឹងជួបវាម្តងទៀត!", "That’s fine! We’ll meet it again!"], ["ចាំបន្តិចម្តងៗ! កុំប្រញាប់!", "Bit by bit! No hurry!"]],
};

export const talk = { ...chat, ...play };
export const talkFiles = { chat, play };
