/**
 * Everything there is to read, in one place.
 *
 * Each book is both a picture book (from akshara) and a set of flashcards
 * (from kflashcard): one line is one page and one card.
 *
 *   picture | Khmer | English                       stories, words
 *   picture | letter | example word | its English   letters
 *
 * A picture is either the name of a file in public/art ("02-05") or an emoji.
 * Number pages add the digit. The printed book has 8 ducks for seven, 9 apples
 * for eight, 10 flowers for nine and 13 sweets for ten, so those four are
 * counted out in emoji ("🦆*7") instead.
 * `cover` and `end` are the first and last page of the printed book.
 */

const story = (id, cover, km, en, text) => ({ id, shelf: "stories", cover, km, en, text });
const letters = (id, cover, km, en, text, end) => ({ id, shelf: "letters", cover, km, en, text, end });
const words = (id, cover, km, en, text, end) => ({ id, shelf: "words", cover, km, en, text, end });

const source = [
  story("puppy", "02-01", "កូនឆ្កែឆ្លាត", "Smart Puppy", `
02-02|កូនឆ្កែ ផាត់ពណ៌រូបភាព។|The puppy colors the picture.
02-03|កូនឆ្កែ ផ្លុំពពុះសាប៊ូច្រើនណាស់។|The puppy blows many soap bubbles.
02-04|កូនឆ្កែ មើលពពុះសាប៊ូហោះ។|The puppy watches the bubbles fly.
02-05|កូនឆ្កែ ជិះកង់បីលេងសប្បាយ។|The puppy rides a tricycle happily.
02-06|កូនឆ្កែ ជិះទោងយោលទៅមក។|The puppy swings on a swing back and forth.
02-07|កូនឆ្កែ លេងរអិលចុះក្រោម។|The puppy slides down the slide.
02-08|កូនឆ្កែ សង់វាំងខ្សាច់ដ៏ស្អាត។|The puppy builds a beautiful sandcastle.
02-09|កូនឆ្កែ ចែកនំឱ្យមិត្តភក្តិញ៉ាំ។|The puppy shares a cookie with a friend.
02-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី កូនឆ្កែ។|Time to sleep. Goodnight, puppy.`),

  story("dragon", "08-01", "នាគតូច", "Little Dragon", `
08-02|នាគតូច រៀបប្លុកឈើពណ៌។|The dragon plays with colorful blocks.
08-03|នាគតូច សង់ផ្ទះខ្ពស់មួយ។|The dragon builds a tall house.
08-04|នាគតូច គូររូបនៅលើក្រដាស។|The dragon draws a picture on paper.
08-05|នាគតូច ផាត់ពណ៌រូបភាព។|The dragon colors the picture.
08-06|នាគតូច ផ្លុំពពុះសាប៊ូច្រើនណាស់។|The dragon blows many soap bubbles.
08-07|នាគតូច មើលពពុះសាប៊ូហោះ។|The dragon watches the bubbles fly.
08-08|នាគតូច ជិះកង់បីលេងសប្បាយ។|The dragon rides a tricycle happily.
08-09|នាគតូច ជិះទោងយោលទៅមក។|The dragon swings on a swing back and forth.
08-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី នាគតូច។|Time to sleep. Goodnight, dragon.`),

  story("monkey", "03-01", "កូនស្វា", "Little Monkey", `
03-02|កូនស្វា អានសៀវភៅរឿង។|The monkey reads a storybook.
03-03|កូនស្វា មើលរូបភាពក្នុងសៀវភៅ។|The monkey looks at the pictures in the book.
03-04|កូនស្វា ស្ងាបធំមួយ។|The monkey yawns a big yawn.
03-05|កូនស្វា ងក់ក្បាលងងុយគេង។|The monkey nods, feeling sleepy.
03-06|កូនស្វា មើលព្រះច័ន្ទរះ។|The monkey looks at the rising moon.
03-07|កូនស្វា រាប់ផ្កាយនៅលើមេឃ។|The monkey counts the stars in the sky.
03-08|កូនស្វា ចូលក្នុងភួយដ៏កក់ក្តៅ។|The monkey gets into a cozy blanket.
03-09|កូនស្វា បិទភ្នែកគេងលក់។|The monkey closes its eyes and falls asleep.
03-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី កូនស្វា។|Time to sleep. Goodnight, monkey.`),

  story("ai-friend", "14-1", "មិត្តតូចរបស់ខ្ញុំឈ្មោះ អេអាយ", "My Little Friend AI", `
14-2|អេអាយ ជាមិត្តតូចដ៏ឆ្លាតវៃ។ ចូលចិត្តជួយកូន!|AI is a clever little friend who loves to help you!
14-3|អេអាយ ចេះរៀនពីរូបភាព ដូចកូនដែរ!|AI can learn from pictures, just like you!
14-4|អេអាយ អាចគូររូបស្អាតៗ និងលេងភ្លេង។|AI can draw pretty pictures and play music.
14-5|អេអាយ ពូកែរៀបប្លុកលេង។ តោះសង់ផ្ទះខ្ពស់ៗ!|Building together
14-6|អេអាយ ស្គាល់សត្វច្រើនណាស់។ មើលនុ៎ះ មេអំបៅ!|Looking at a butterfly
14-7|ដល់ម៉ោងញ៉ាំផ្លែឈើហើយ។ ឆ្ងាញ់ណាស់!|Yummy fruits!
14-8|លេងរួច ត្រូវងូតទឹក។ លាងខ្លួនឱ្យស្អាត!|Bath time
14-9|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី អេអាយ។|Goodnight!`),

  story("astronaut", "28-01", "អវកាសយានិកតូច", "Little Astronaut", `
28-02|អវកាសយានិក ប្រមូលស្លឹកឈើជ្រុះ។|The astronaut collects fallen leaves.
28-03|អវកាសយានិក មើលសត្វល្អិតតូចមួយ។|The astronaut watches a little bug.
28-04|អវកាសយានិក លេងទឹកក្នុងអាង។|The astronaut splashes water in the tub.
28-05|អវកាសយានិក ងូតទឹកដុសសាប៊ូ។|The astronaut takes a bath with soap.
28-06|អវកាសយានិក ជូតខ្លួនឱ្យស្ងួត។|The astronaut dries off with a towel.
28-07|អវកាសយានិក ស្លៀកខោអាវដេកយប់។|The astronaut puts on pajamas.
28-08|អវកាសយានិក ញ៉ាំអាហារពេលល្ងាច។|The astronaut eats dinner.
28-09|អវកាសយានិក ផឹកទឹកមួយកែវ។|The astronaut drinks a glass of water.
28-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី អវកាសយានិក។|Time to sleep. Goodnight, astronaut.`),

  story("giraffe", "21-01", "សត្វកវែង", "Giraffe", `
21-02|សត្វកវែង សង់ផ្ទះខ្ពស់មួយ។|The giraffe builds a tall house.
21-03|សត្វកវែង គូររូបនៅលើក្រដាស។|The giraffe draws a picture on paper.
21-04|សត្វកវែង ផាត់ពណ៌រូបភាព។|The giraffe colors the picture.
21-05|សត្វកវែង ផ្លុំពពុះសាប៊ូច្រើនណាស់។|The giraffe blows many soap bubbles.
21-06|សត្វកវែង មើលពពុះសាប៊ូហោះ។|The giraffe watches the bubbles fly.
21-07|សត្វកវែង ជិះកង់បីលេងសប្បាយ។|The giraffe rides a tricycle happily.
21-08|សត្វកវែង ជិះទោងយោលទៅមក។|The giraffe swings on a swing back and forth.
21-09|សត្វកវែង លេងរអិលចុះក្រោម។|The giraffe slides down the slide.
21-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី សត្វកវែង។|Time to sleep. Goodnight, giraffe.`),

  story("firefighter", "30-01", "អ្នកពន្លត់អគ្គីភ័យតូច", "Little Firefighter", `
30-02|អ្នកពន្លត់អគ្គីភ័យ ស្លៀកខោអាវដេកយប់។|The firefighter puts on pajamas.
30-03|អ្នកពន្លត់អគ្គីភ័យ ញ៉ាំអាហារពេលល្ងាច។|The firefighter eats dinner.
30-04|អ្នកពន្លត់អគ្គីភ័យ ផឹកទឹកមួយកែវ។|The firefighter drinks a glass of water.
30-05|អ្នកពន្លត់អគ្គីភ័យ អានសៀវភៅរឿង។|The firefighter reads a storybook.
30-06|អ្នកពន្លត់អគ្គីភ័យ មើលរូបភាពក្នុងសៀវភៅ។|The firefighter looks at the pictures in the book.
30-07|អ្នកពន្លត់អគ្គីភ័យ ស្ងាបធំមួយ។|The firefighter yawns a big yawn.
30-08|អ្នកពន្លត់អគ្គីភ័យ ងក់ក្បាលងងុយគេង។|The firefighter nods, feeling sleepy.
30-09|អ្នកពន្លត់អគ្គីភ័យ មើលព្រះច័ន្ទរះ។|The firefighter looks at the rising moon.
30-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី អ្នកពន្លត់អគ្គីភ័យ។|Time to sleep. Goodnight, firefighter.`),

  story("little-boy", "05-01", "ក្មេងប្រុសតូច", "Little Boy", `
05-02|ក្មេងប្រុស ដើរលេងក្នុងសួនច្បារ។|The baby boy walks in the garden.
05-03|ក្មេងប្រុស ហិតក្លិនផ្កាដ៏ក្រអូប។|The baby boy smells a fragrant flower.
05-04|ក្មេងប្រុស មើលឃើញមេអំបៅហើរ។|The baby boy sees a flying butterfly.
05-05|ក្មេងប្រុស រត់ដេញចាប់មេអំបៅ។|The baby boy runs chasing the butterfly.
05-06|ក្មេងប្រុស អង្គុយលេងក្រោមដើមឈើធំ។|The baby boy sits under a big tree.
05-07|ក្មេងប្រុស លេងបាល់ពណ៌ក្រហម។|The baby boy plays with a red ball.
05-08|ក្មេងប្រុស ទាត់បាល់ទៅលើអាកាស។|The baby boy kicks the ball up high.
05-09|ក្មេងប្រុស រៀបប្លុកឈើពណ៌។|The baby boy plays with colorful blocks.
05-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី ក្មេងប្រុស។|Time to sleep. Goodnight, baby boy.`),

  story("scientist", "31-01", "អ្នកវិទ្យាសាស្ត្រតូច", "Little Scientist", `
31-02|អ្នកវិទ្យាសាស្ត្រ ផឹកទឹកដោះគោមួយកែវ។|The scientist drinks a glass of milk.
31-03|អ្នកវិទ្យាសាស្ត្រ ញ៉ាំអាហារពេលព្រឹកយ៉ាងឆ្ងាញ់។|The scientist eats a yummy breakfast.
31-04|អ្នកវិទ្យាសាស្ត្រ ដើរលេងក្នុងសួនច្បារ។|The scientist walks in the garden.
31-05|អ្នកវិទ្យាសាស្ត្រ រត់ដេញចាប់មេអំបៅ។|The scientist runs chasing the butterfly.
31-06|អ្នកវិទ្យាសាស្ត្រ លេងបាល់ពណ៌ក្រហម។|The scientist plays with a red ball.
31-07|អ្នកវិទ្យាសាស្ត្រ ភ្ញាក់ពីគេងនៅពេលព្រឹក។|The scientist wakes up in the morning.
31-08|អ្នកវិទ្យាសាស្ត្រ ញញឹមទទួលពន្លឺព្រះអាទិត្យ។|The scientist smiles at the sunshine.
31-09|អ្នកវិទ្យាសាស្ត្រ លាងមុខឱ្យស្អាត។|The scientist washes face cleanly.
31-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី អ្នកវិទ្យាសាស្ត្រ។|Time to sleep. Goodnight, scientist.`),

  story("naughty-monkey", "04-01", "កូនស្វារពឹស", "Naughty Monkey", `
04-02|កូនស្វា អានសៀវភៅរឿង។|The monkey reads a storybook.
04-03|កូនស្វា មើលរូបភាពក្នុងសៀវភៅ។|The monkey looks at the pictures in the book.
04-04|កូនស្វា ស្ងាបធំមួយ។|The monkey yawns a big yawn.
04-05|កូនស្វា ងក់ក្បាលងងុយគេង។|The monkey nods, feeling sleepy.
04-06|កូនស្វា មើលព្រះច័ន្ទរះ។|The monkey looks at the rising moon.
04-07|កូនស្វា រាប់ផ្កាយនៅលើមេឃ។|The monkey counts the stars in the sky.
04-08|កូនស្វា ចូលក្នុងភួយដ៏កក់ក្តៅ។|The monkey gets into a cozy blanket.
04-09|កូនស្វា បិទភ្នែកគេងលក់។|The monkey closes its eyes and falls asleep.
04-10|ដល់ម៉ោងគេងហើយ។ រាត្រីសួស្តី កូនស្វា។|Time to sleep. Goodnight, monkey.`),

  letters("consonants", "13-01", "ព្យញ្ជនៈ", "Consonants", `
13-02|ក|ក្តាម|Crab
13-03|ខ|ខ្លា|Tiger
13-04|គ|គោ|Cow
13-05|ឃ|ឃ្មុំ|Bee
13-06|ង|ងាវ|Clam
13-07|ច|ចេក|Banana
13-08|ឆ|ឆ័ត្រ|Umbrella
13-09|ជ|ជ្រូក|Pig
13-10|ឈ|ឈើ|Tree
13-11|ញ|ញញួរ|Hammer
13-12|ដ|ដំរី|Elephant
13-13|ឋ|ឋានសួគ៌|Heaven
13-14|ឌ|ឌីងដុង|Bell
13-15|ឍ|ឍាមរា|Ceremonial fan
13-16|ណ|ណេន|Novice monk
13-17|ត|តោ|Lion
13-18|ថ|ថូ|Vase
13-19|ទ|ទន្សាយ|Rabbit
13-20|ធ|ធ្មេញ|Tooth
13-21|ន|នាគ|Dragon
13-22|ប|បក្សី|Bird
13-23|ផ|ផ្កា|Flower
13-24|ព|ពពែ|Goat
13-25|ភ|ភ្នំ|Mountain
13-26|ម|មេអំបៅ|Butterfly
13-27|យ|យន្តហោះ|Airplane
13-28|រ|រថភ្លើង|Train
13-29|ល|ល្ហុង|Papaya
13-30|វ|វ៉ែនតា|Glasses
13-31|ស|សេះ|Horse
13-32|ហ|ហង្ស|Swan
13-33|ឡ|ឡាន|Car
13-34|អ|អណ្តើក|Turtle`, ["13-35", "ពូកែណាស់! កូនរៀនចប់ហើយ។", "Great job! You finished."]),

  letters("vowels", "26-01", "ស្រៈនិស្ស័យ", "Vowels", `
26-02|កា|ផ្កា|Flower
26-03|កិ|នាឡិកា|Clock
26-04|កី|មី|Noodles
26-05|កឹ|មឹក|Squid
26-06|កឺ|ភ្លឺ|Bright
26-07|កុ|តុ|Table
26-08|កូ|ទូក|Boat
26-09|កួ|មួក|Hat
26-10|កើ|ឈើ|Tree
26-11|កឿ|លឿង|Yellow
26-12|កៀ|ចៀម|Sheep
26-13|កេ|មេអំបៅ|Butterfly
26-14|កែ|កែវ|Glass
26-15|កៃ|កន្ត្រៃ|Scissors
26-16|កោ|ខោ|Pants
26-17|កៅ|កៅអី|Chair
26-18|កុំ|ឃ្មុំ|Bee
26-19|កំ|នំ|Cake
26-20|កាំ|របាំ|Dance
26-21|កះ|ផ្ទះ|House
26-22|កុះ|ពុះ|Boil
26-23|កេះ|សេះ|Horse
26-24|កោះ|កោះ|Island
|កៈ||`, ["26-38", "ពូកែណាស់! កូនរៀនចប់ហើយ។", "Great job! You finished."]),

  letters("independent-vowels", "26-33", "ស្រៈពេញតួ", "Independent vowels", `
26-25|ឥ|ឥន្ទ្រី|Eagle
26-26|ឦ|ឦសាន|Northeast
26-27|ឧ|ឧទ្យាន|Park
|ឨ||
26-28|ឩ|ឩរុ|Thigh
26-29|ឪ|ឪឡឹក|Watermelon
26-30|ឫ|ឫសឈើ|Tree roots
26-31|ឬ|ឬស្សី|Bamboo
26-32|ឭ|ឭក|Remember
26-33|ឮ|ឮសូរ|Hear
26-34|ឯ|ឯកសណ្ឋាន|Uniform
26-35|ឰ|ឰដ៏|In the sky
26-36|ឱ|ឱសថ|Medicine
|ឲ||
|ឳ||`, ["26-38", "ពូកែណាស់! កូនរៀនចប់ហើយ។", "Great job! You finished."]),

  letters("subscripts", "", "ជើងអក្សរ", "Subscripts",
    [..."កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ"].map((c) => `|${c}\u17d2${c}||`).join("\n")),

  words("numbers", "18-01", "លេខ", "Numbers", `
០|សូន្យ|Zero
18-02 ១|មួយ|One
18-03 ២|ពីរ|Two
18-04 ៣|បី|Three
18-05 ៤|បួន|Four
18-06 ៥|ប្រាំ|Five
18-07 ៦|ប្រាំមួយ|Six
🦆*7 ៧|ប្រាំពីរ|Seven
🍎*8 ៨|ប្រាំបី|Eight
🌸*9 ៩|ប្រាំបួន|Nine
🍬*10 ១០|ដប់|Ten`, ["18-12", "ពូកែណាស់! កូនរៀនចប់ហើយ។", "Great job! You finished."]),

  words("farm-animals", "23-01", "សត្វស្រុក", "Farm animals", `
23-02|គោ|Cow
23-03|ក្របី|Water buffalo
23-04|ជ្រូក|Pig
23-05|មាន់|Chicken
23-06|ទា|Duck
23-07|ឆ្កែ|Dog
23-08|ឆ្មា|Cat
23-09|សេះ|Horse
23-10|ពពែ|Goat
23-11|ចៀម|Sheep`, ["23-12", "ពូកែណាស់! ស្គាល់សត្វស្រុកអស់ហើយ។", "Great job! You know all farm animals."]),

  words("wild-animals", "22-01", "សត្វព្រៃ", "Wild animals", `
22-02|ដំរី|Elephant
22-03|ខ្លា|Tiger
22-04|តោ|Lion
22-05|ស្វា|Monkey
22-06|ក្តាន់|Deer
22-07|ខ្លាឃ្មុំ|Bear
22-08|រមាស|Rhino
22-09|ក្រពើ|Crocodile
22-10|កញ្ជ្រោង|Fox
22-11|សេះបង្កង់|Zebra
13-22|សត្វស្លាប|Bird
🐁|កណ្តុរ|Mouse`, ["22-12", "ពូកែណាស់! ក្លាហានដូចតោ។", "Great job! Brave as a lion."]),

  words("fruits", "11-01", "ផ្លែឈើ", "Fruits", `
11-02|ស្វាយ|Mango
11-03|ដូង|Coconut
11-04|ឪឡឹក|Watermelon
11-05|ម្នាស់|Pineapple
11-06|ផ្លែប៊ឺរ|Avocado
11-07|ទុរេន|Durian
11-08|ស្ត្របឺរី|Strawberry
11-09|ក្រូច|Tangerine
11-10|មង្ឃុត|Mangosteen
11-11|ចេក|Banana`, ["11-12", "ពូកែណាស់! ផ្លែឈើមានជីវជាតិ។", "Great job! Fruits are healthy."]),

  words("vegetables", "09-01", "បន្លែ", "Vegetables", `
09-02|ការ៉ុត|Carrot
09-03|ប៉េងប៉ោះ|Tomato
09-04|ដំឡូង|Potato
09-05|ស្ពៃក្តោប|Cabbage
09-06|ពោត|Corn
09-07|ខាត់ណា|Cauliflower
09-08|ល្ពៅ|Pumpkin
09-09|ត្រសក់|Cucumber`, ["09-10", "ពូកែណាស់! ញ៉ាំបន្លែជំនួយកម្លាំង។", "Great job! Eating vegetables makes you strong."]),

  words("food", "20-06", "អាហារ", "Food", `
🍚|បាយ|Rice, food
💧|ទឹក|Water
🍖|សាច់|Meat
🐟|ត្រី|Fish
09-01|បន្លែ|Vegetables
11-01|ផ្លែឈើ|Fruit
🍲|ស៊ុប|Soup
🥛|ទឹកដោះគោ|Milk
🧂|ស្ករ|Sugar
🍞|នំបុ័ង|Bread`),

  words("colors", "12-01", "ពណ៌", "Colors", `
12-02|ពណ៌ក្រហម|Red
12-03|ពណ៌ខៀវ|Blue
12-04|ពណ៌លឿង|Yellow
12-05|ពណ៌បៃតង|Green
12-06|ពណ៌ទឹកក្រូច|Orange
12-07|ពណ៌ផ្កាឈូក|Pink
12-08|ពណ៌ស្វាយ|Purple
12-09|ពណ៌ស|White
12-10|ពណ៌ខ្មៅ|Black
12-11|ពណ៌ត្នោត|Brown`, ["12-12", "ពូកែណាស់! ស្គាល់ពណ៌អស់ហើយ។", "Great job! You know all colors."]),

  words("shapes", "17-01", "រូបរាង", "Shapes", `
17-02|រង្វង់|Circle
17-03|ការ៉េ|Square
17-04|ត្រីកោណ|Triangle
17-05|ចតុកោណ|Rectangle
17-06|ផ្កាយ|Star
17-07|បេះដូង|Heart
17-08|ពងក្រពើ|Oval
17-09|ពេជ្រ|Diamond`, ["17-10", "ពូកែណាស់! ស្គាល់រូបរាងគ្រប់គ្នា។", "Great job! You know all the shapes."]),

  words("body", "16-01", "រាងកាយខ្ញុំ", "My body", `
16-02|ក្បាល|Head
16-03|ភ្នែក|Eyes
16-04|ច្រមុះ|Nose
16-05|មាត់|Mouth
16-06|ត្រចៀក|Ears
16-07|ដៃ|Hands
16-08|ជើង|Legs
16-09|សក់|Hair`, ["16-10", "ពូកែណាស់! ថែរក្សារាងកាយឱ្យល្អ។", "Great job! Take good care of your body."]),

  words("clothes", "25-01", "សម្លៀកបំពាក់", "Clothes", `
25-02|អាវ|Shirt
25-03|ខោ|Pants
25-04|សំពត់|Skirt
25-05|រ៉ូប|Dress
25-06|មួក|Hat
25-07|ស្បែកជើង|Shoes
25-08|ស្រោមជើង|Socks
25-09|ខ្សែក្រវាត់|Belt
25-10|វ៉ែនតា|Glasses
25-11|កាបូប|Bag`, ["25-12", "ពូកែណាស់! ស្លៀកពាក់ស្អាតណាស់។", "Great job! Looking good."]),

  words("feelings", "29-01", "អារម្មណ៍", "Feelings", `
29-02|សប្បាយ|Happy
29-03|ក្រៀមក្រំ|Sad
29-04|ខឹង|Angry
29-05|ភ័យខ្លាច|Scared
29-06|ភ្ញាក់ផ្អើល|Surprised
29-07|អៀន|Shy
29-08|ងងុយ|Sleepy
29-09|ហត់នឿយ|Tired
29-10|រំភើប|Excited
29-11|ស្រឡាញ់|Loving
😟|បារម្ភ|Worried
😑|អផ្សុក|Bored`, ["29-12", "ពូកែណាស់! យល់ពីអារម្មណ៍បានល្អ។", "Great job! Understanding feelings."]),

  words("greetings", "👋", "ការស្វាគមន៍", "Greetings", `
👋|សួស្តី|Hello
🙏|អរគុណ|Thank you
😅|សូមទោស|Sorry, excuse me
🚶|លាហើយ|Goodbye
👦|បាទ|Yes (said by boys)
👧|ចាស|Yes (said by girls)
❌|ទេ|No
😊|សុខសប្បាយទេ|How are you?`),

  words("family", "👨‍👩‍👧‍👦", "ក្រុមគ្រួសារ", "Family", `
👩|ម៉ែ|Mother
👨|ប៉ា|Father
👦|បងប្រុស|Older brother
👧|បងស្រី|Older sister
🧒|ប្អូនប្រុស|Younger brother
👧🏻|ប្អូនស្រី|Younger sister
👴|តា|Grandfather
👵|យាយ|Grandmother`),

  words("relatives", "👪", "សាច់ញាតិ", "Relatives", `
👨|ពូ|Uncle (younger than parent)
👩|មីង|Aunt (younger than parent)
🧑|អ៊ំ|Uncle or aunt (older than parent)
🧒|ក្មួយ|Nephew or niece
🧑‍🤝‍🧑|ជីដូនមួយ|Cousin
👶|ចៅ|Grandchild
🤵|ប្តី|Husband
👰|ប្រពន្ធ|Wife
👦|កូនប្រុស|Son
👧|កូនស្រី|Daughter`),

  words("routines", "20-01", "សកម្មភាពខ្ញុំ", "My day", `
20-02|ភ្ញាក់|Wake up
20-03|ដុសធ្មេញ|Brush teeth
20-04|ងូតទឹក|Take a bath
20-05|ស្លៀកពាក់|Get dressed
20-06|ញ៉ាំអាហារ|Eat breakfast
20-07|ទៅរៀន|Go to school
20-08|លេង|Play
20-09|កិច្ចការផ្ទះ|Do homework
20-10|អានសៀវភៅ|Read a book
20-11|ចូលគេង|Go to sleep`, ["20-12", "ពូកែណាស់! ក្មេងល្អិតឧស្សាហ៍។", "Great job! Diligent little one."]),

  words("school", "24-01", "សម្ភារៈសិក្សា", "School things", `
24-02|កាតាប|Backpack
24-03|សៀវភៅ|Book
24-04|ខ្មៅដៃ|Pencil
24-05|ជ័រលុប|Eraser
24-06|បន្ទាត់|Ruler
24-07|ក្តារខៀន|Blackboard
24-08|ដីស|Chalk
24-09|កន្ត្រៃ|Scissors
24-10|កាវ|Glue
24-11|តុរៀន|Desk`, ["24-12", "ពូកែណាស់! ត្រៀមខ្លួនទៅរៀន។", "Great job! Ready for school."]),

  words("everyday", "🔑", "របស់របរប្រចាំថ្ងៃ", "Everyday things", `
📱|ទូរស័ព្ទ|Phone
24-03|សៀវភៅ|Book
🖊️|ប៊ិក|Pen
24-04|ខ្មៅដៃ|Pencil
26-07|តុ|Table
26-17|កៅអី|Chair
25-11|កាបូប|Bag
🔑|កូនសោ|Key
26-03|នាឡិកា|Clock, watch
💵|លុយ|Money
25-01|ខោអាវ|Clothes
📄|ក្រដាស|Paper`),

  words("jobs", "01-01", "ការងារ", "Jobs", `
01-02|គ្រូ|Teacher
01-03|ពេទ្យ|Doctor
01-04|ប៉ូលិស|Police
01-05|ទាហាន|Soldier
01-06|ពន្លត់អគ្គីភ័យ|Firefighter
01-07|កសិករ|Farmer
01-08|ចុងភៅ|Chef
01-09|ជាងសំណង់|Builder
01-10|អ្នកបើកបរ|Driver
01-11|អ្នកវិទ្យាសាស្ត្រ|Scientist`, ["01-12", "ពូកែណាស់! ធំឡើងចង់ធ្វើអ្វី?", "Great job! What do you want to be?"]),

  words("vehicles", "15-08", "យានយន្ត", "Vehicles", `
15-02|កង់|Bicycle
15-03|ម៉ូតូ|Motorcycle
15-04|ឡាន|Car
15-05|ឡានក្រុង|Bus
15-06|រថភ្លើង|Train
15-07|កប៉ាល់|Ship
15-08|យន្តហោះ|Airplane
15-09|ឧទ្ធម្ភាគចក្រ|Helicopter
15-10|កាណូត|Boat
15-11|រទេះ|Cart`, ["15-12", "ពូកែណាស់! អ្នកបើកបរតូច។", "Great job! Little driver."]),

  words("buildings", "27-01", "អគារ និងសំណង់", "Buildings", `
27-02|ផ្ទះ|House
27-03|សាលារៀន|School
27-04|មន្ទីរពេទ្យ|Hospital
27-05|ប្រាសាទ|Temple, Angkor Wat
27-06|បណ្ណាល័យ|Library
27-07|ប៉ម|Tower
27-08|ស្ពាន|Bridge
27-09|វាំង|Palace
🏪|ផ្សារ|Market
🛕|វត្ត|Pagoda
🏦|ធនាគារ|Bank
🍽️|ភោជនីយដ្ឋាន|Restaurant
🏨|សណ្ឋាគារ|Hotel
🚓|ប៉ុស្តិ៍នគរបាល|Police station
✈️|ព្រលានយន្តហោះ|Airport`, ["27-10", "ពូកែណាស់! រៀនចប់គ្រប់សំណង់ហើយ។", "Great job! You know all structures."]),

  words("instruments", "32-01", "ឧបករណ៍តន្ត្រីខ្មែរ", "Khmer instruments", `
32-02|រនាត|Xylophone
32-03|ទ្រ|Fiddle
32-04|ឃឹម|Dulcimer
32-05|ខ្លុយ|Flute
32-06|ស្គរ|Drum
32-07|គង|Gong
32-08|ឆាប|Cymbals
32-09|ឈិង|Finger cymbals
32-10|ចាប៉ី|Chapei
32-11|ស្នែង|Animal horn`, ["32-12", "ពូកែណាស់! អ្នកតន្ត្រីតូច។", "Great job! Little musician."]),

  words("days", "07-1", "ថ្ងៃទាំង៧", "Days of the week", `
07-2|ថ្ងៃច័ន្ទ|Monday
07-3|ថ្ងៃអង្គារ|Tuesday
07-4|ថ្ងៃពុធ|Wednesday
07-5|ថ្ងៃព្រហស្បតិ៍|Thursday
07-6|ថ្ងៃសុក្រ|Friday
07-7|ថ្ងៃសៅរ៍|Saturday
07-8|ថ្ងៃអាទិត្យ|Sunday`, ["07-9", "ពូកែណាស់! សប្តាហ៍ថ្មីដ៏រីករាយ។", "Great job! Happy new week."]),

  words("months", "06-01", "ខែទាំង១២", "Months of the year", `
06-02|ខែមករា|January
06-03|ខែកុម្ភៈ|February
06-04|ខែមីនា|March
06-05|ខែមេសា|April
06-06|ខែឧសភា|May
06-07|ខែមិថុនា|June
06-08|ខែកក្កដា|July
06-09|ខែសីហា|August
06-10|ខែកញ្ញា|September
06-11|ខែតុលា|October
06-12|ខែវិច្ឆិកា|November
06-13|ខែធ្នូ|December`, ["06-14", "ពូកែណាស់! ឆ្នាំថ្មីដ៏រីករាយ។", "Great job! Happy new year."]),

  words("time", "🕐", "ពេលវេលា", "Time", `
📆|ថ្ងៃ|Day
🗓️|សប្តាហ៍|Week
🌙|ខែ|Month
🎉|ឆ្នាំ|Year
🕐|ម៉ោង|Hour
⏱️|នាទី|Minute
🌅|ព្រឹក|Morning
🌞|ថ្ងៃត្រង់|Noon
🌇|ល្ងាច|Evening
🌃|យប់|Night`),

  words("solar-system", "10-01", "ប្រព័ន្ធព្រះអាទិត្យ", "Solar system", `
10-02|ព្រះអាទិត្យ|The Sun
10-06|ព្រះច័ន្ទ|The Moon
10-03|ភពពុធ|Mercury
10-04|ភពសុក្រ|Venus
10-05|ភពផែនដី|Earth
10-07|ភពអង្គារ|Mars
10-08|ភពព្រហស្បតិ៍|Jupiter
10-09|ភពសៅរ៍|Saturn
10-10|ភពអ៊ុយរ៉ានុស|Uranus
10-11|ភពណិបទូន|Neptune`, ["10-12", "ពូកែណាស់! អ្នកអវកាសតូច។", "Great job! Little astronaut."]),
];

/** Reads a picture name: "02-05", "🔑", "18-02 ១" (with its digit) or "🦆*7 ៧" (seven ducks). */
function picture(name) {
  const found = {};
  for (const part of (name || "").split(" ").filter(Boolean)) {
    if (/^\d\d-\d+$/.test(part)) found.art = part;
    else if (/^[០-៩]+$/.test(part)) found.digit = part;
    else [found.emoji, found.count] = part.split("*");
  }
  return found;
}

export const books = source.map(({ text, end, cover, ...book }) => ({
  ...book,
  cover: picture(cover),
  pages: text.trim().split("\n").map((line, i) => {
    const [name, km, a, b] = line.split("|");
    const page = { id: `${book.id}-${i + 1}`, ...picture(name), km };
    return book.shelf === "letters" ? { ...page, word: a || undefined, en: b || "" } : { ...page, en: a };
  }),
  end: end && { ...picture(end[0]), km: end[1], en: end[2] },
}));

export const shelves = [
  { id: "stories", km: "រឿងនិទាន", en: "Stories" },
  { id: "letters", km: "អក្សរ", en: "Letters" },
  { id: "words", km: "ពាក្យ", en: "Words" },
];

export const bookById = Object.fromEntries(books.map((book) => [book.id, book]));
