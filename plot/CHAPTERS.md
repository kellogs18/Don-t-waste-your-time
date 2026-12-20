# Chapters

*Generated from `src/story/content` by `npm run story:docs`. Do not edit by hand.*

**The Valley That Forgot Its Name**: Every little town has a story.

Each chapter uses a fixed map (deck seed). The test suite proves every goal in a chapter can be met together on that map, and that each goal on its own can be met on any deck. Story goals never change the score.

## 1. Willowbrook: The Shop with the Bell

Featured: **Clara Finch**, Keeper of the last shop in Willowbrook. Map seed `campaign:willowbrook`. Fragment: *The photograph*.

### Elias’s letter

> Dear friend,
>
> You won't know me. I was the stationmaster at Old Station until the trains stopped, which was longer ago than I like to count. Since then the valley has been quietly forgetting itself: one shutter, one empty field, one locked gate at a time.
>
> I'm told you have a knack for little towns. I have seven of them, and a festival nobody has lit in years. Would you start with Willowbrook? Clara keeps the shop there. She'll pretend she doesn't need help. She does.
>
> With hope, and a timetable I keep for no good reason,  
> Elias Marlow

### The town

Willowbrook sits where the river bends under the willows. It used to be the first stop on the line. Now it's a handful of shuttered cottages, an overgrown green and one stubborn general store with a brass bell over the door.

### Introduction

- **Clara:** Elias sent you? He's been writing to people for years. You're the first one who turned up. Come in, mind the mop.
  - *(at Friend or closer)* Back again? I've already put the kettle on. Let's see what we can make of the old place this time.
- **Clara:** Here's the thing. A village needs three things: somewhere to live, something to eat, and somewhere to bump into each other. We've got a shop, which covers about a third of the third one.
- **Clara:** Give people homes next to something worth walking to, get a few fields going, and give us a proper gathering place. I'll handle the gossip.

### Main mission

- **Bring Willowbrook back to life** `wb-mission` · pleases Clara +2
  - All of:
    - **4 Houses next to a Park or Market** `wb-homes` (Homes worth living in.)
      - On completion: **Clara:** Four families with somewhere to walk to. I can hear doors opening already.
    - **A row with 3 Farms** `wb-fields` (Food that doesn't come in a tin.)
      - On completion: **Clara:** Proper fields in a row. Eggs that weren't on a lorry for three days. Imagine.
    - **A Market or Park touching 3 Houses** `wb-heart` (A gathering place on everyone's doorstep.)
      - On completion: **Clara:** There it is: a place you can't leave your house without passing. That's how gossip starts. Wonderful.
      - Any one of:
        - **A Market touching 3 Houses** `wb-heart-m`
        - **A Park touching 3 Houses** `wb-heart-p`

### Side goals

- **A Market with 3 different neighbour types** `wb-variety` · pleases Clara +1
  - On completion: **Clara:** A Market with a bit of everything round it. That's a shop people visit on purpose.
- **Reach 75 points** `wb-points`
  - On completion: **Elias:** Seventy-five. I wrote it in the ledger, in ink.

### Personal request from Clara

- **A Market beside a Park** `wb-request` (Clara wants to put a bench outside the shop. A bench needs a view.) · pleases Clara +2
  - On completion: **Clara:** A bench, a view and a shop. If anyone needs me, I'll be "taking inventory" out front.

### Milestones

- after building 1: **Clara:** First one down. The willows look relieved.
- after building 13: **Clara:** Halfway. Mrs Abbott walked past twice this morning. She claims it was for exercise.
- when “wb-heart” is met: **Elias:** Clara tells me there's a crowd at the gathering place. She sounds annoyed, which means she's delighted.

### Neighbourhood reactions

- when the pattern appears (`hub`): **Clara:** Two cottages sharing one green. Someone will start a hedge feud by June.
- when the pattern appears (`touching`): **Clara:** Hm. A Factory right next to a cottage. They'll hear it through the wall. Your call, but I'd expect complaints.

### Ending

- **Restored** (main mission met): Willowbrook has its doors open again. The bell over Clara's shop rang eleven times before lunch, and she counted every one.
- **Recovering** (not yet): Willowbrook is stirring, though it isn't quite itself yet. A few lights in a few windows, and Clara keeping count.
- **Request met:** Clara's bench went in the same afternoon. She sits on it every morning and calls it "supervising".
- **Town identity reaction:**
  - *Farming town:* Clara: "The whole village smells of hay. I've started stocking twine by the yard. Never thought I'd say this, but I like it."
  - *Market town:* Clara: "Look at all this trade! I'm not the only shop any more and I'm not even jealous. Mostly."
  - *Working town:* Clara: "Busy, isn't it? Smoke on the hill and workers in at lunch. Not what I pictured, but they buy a lot of sandwiches."
  - *Garden town:* Clara: "It's green everywhere you look. People keep coming in for seed packets and staying for a chat."
  - *Family town:* Clara: "Prams. There are prams outside my shop. Do you know how long it's been since I had to sweep up a dropped biscuit?"
  - *Crossroads town:* Clara: "Everything leads to everything. People pass through on the way to somewhere and stop at mine for a paper."
  - *Thriving town:* Clara: "A bit of everything and all of it working. That's a village. That's what my grandmother called a village."
- **Elias:** P.S. Clara found something behind her till and sent it to me without a word. A photograph. I recognise the platform; it's Old Station. I'll write when I know more. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🏭 🌳 🏠 🌾 🏪
🌳 🏠 🌳 🏭 🌾
🏪 ⛲ 🏠 🏪 🏪
🏭 ⛲ 🏭 🏠 🌳
🌾 ⛲ 🏠 🌾 🌾
```

</details>

## 2. Millhaven: Grandmother's Fields

Featured: **Amélie Roux**, Young farmer in Millhaven. Map seed `campaign:millhaven`. Fragment: *A letter from the mill*.

### Elias’s letter

> Dear friend,
>
> Clara says you have "a good eye and suspiciously tidy handwriting". From her, that's a medal.
>
> The photograph is of a Festival night. Half the valley is on the platform holding lanterns. The banner is torn, but it ends "…HORN VALE". I don't know a town by that name, which is odd, because I know every town on the line.
>
> Next is Millhaven. The fields there fed the whole valley once. Amélie has taken over her grandmother's farm and has more ideas than acres. Help her find somewhere to sell what she grows.
>
> Yours, with the timetable still on my desk,  
> Elias

### The town

Millhaven is all low hills and hedgerows, with a stone mill whose wheel hasn't turned in years. The fields are good, the soil is better, and the market that used to sit by the mill pond is just a square of moss.

### Introduction

- **Amélie:** You came! Good. I have a plan. Several. One of them involves a goat, but we'll get to that.
  - *(at Friend or closer)* You're back! The goat remembers you. She's pretending she doesn't, but she does.
- **Amélie:** Millhaven grew the whole valley's food. Long rows of fields, a mill and a market. Now I've got the fields and nobody to sell to.
- **Amélie:** Put the farms together so they help each other, and put a market where it can reach them. And please, no smoke over my lettuces.

### Main mission

- **Get Millhaven growing and selling** `mh-mission` · pleases Amélie +2
  - All of:
    - **Farms score 12 points** `mh-harvest` (Farms in the same row help each other.)
      - On completion: **Amélie:** Twelve points of harvest! That's a cart and a half. I'm going to need a bigger cart.
    - **2 Farms next to a Market** `mh-stalls` (From field to stall without a lorry.)
      - On completion: **Amélie:** Farms right next to the stalls. The cabbages can practically walk there.

### Side goals

- **A Well doubles a Farm** `mh-mill` (A Well beside a Farm that is its best neighbour.) · pleases Amélie +1, Noah +1
  - On completion: **Amélie:** Water to the fields! Grandmother would be doing a little dance. A dignified one.
- **No Factory touches a Farm** `mh-clean` (Judged when the town is finished.) · pleases Amélie +1

### Personal request from Amélie

- **A House touching both a Farm and a Market** `mh-request` (Amélie wants a cottage between her fields and the stalls, "so I can roll out of bed and straight into work".) · pleases Amélie +2
  - On completion: **Amélie:** A cottage between the fields and the market. I can sleep in for an extra four minutes. Life-changing.

### Milestones

- after building 1: **Amélie:** Ooh, we've started. I've brought snacks. They're carrots. Everything's carrots.
- when “mh-harvest” is met: **Elias:** Amélie's written to say the mill wheel is turning. She underlined "turning" three times.
- after building 20: **Amélie:** Nearly done. The goat has supervised every placement. She approves of about half.

### Neighbourhood reactions

- when the pattern appears (`row`): **Amélie:** Four farms in one row! That's not a field, that's a horizon.
- when the pattern appears (`touching`): **Amélie:** Is that a Factory next to my field? The lettuces are going to taste of chimney.

### Ending

- **Restored** (main mission met): The mill wheel is turning and the market by the pond has stalls again. Amélie sold out by noon and spent the afternoon telling everyone.
- **Recovering** (not yet): Millhaven's fields are greener than they were, though the market is still finding its feet. Amélie calls it "a start with potential".
- **Request met:** Amélie moved into the cottage between the fields and the market the next morning. The goat moved in the morning after.
- **Town identity reaction:**
  - *Farming town:* Amélie: "Fields from here to the hedgerow! This is how Grandmother described it. Exactly how."
  - *Market town:* Amélie: "More stalls than farms, which is a bit backwards, but everyone's buying. I'll grow faster."
  - *Working town:* Amélie: "Lots of industry for a farming town. The workers eat a lot, though, so I'm not complaining. Much."
  - *Garden town:* Amélie: "So many green spaces. The bees are thrilled. I'm thrilled. The goat has eaten a park bench."
  - *Family town:* Amélie: "Families everywhere! I'm giving tours of the farm. Six children asked if the goat has a name. She does. It's Duchess."
  - *Crossroads town:* Amélie: "Everyone passes through Millhaven now. I've sold apples to people who didn't know they wanted apples."
  - *Thriving town:* Amélie: "It's balanced. Fields, homes, trade, green. I didn't know a town could feel tidy and lively at the same time."
- **Elias:** P.S. Amélie sent a letter she found in her grandmother's recipe box. It mentions a "Festival Special" — a train. Every town sent food along the line. And it mentions a young porter. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🌳 🌾 ⛲ 🌾 🏠
🌳 🏪 🏭 🏪 🏭
🏠 🏪 🏠 🏪 🏭
🌾 🌾 🌾 🏠 🏠
🌳 ⛲ 🌳 🏠 🏭
```

</details>

## 3. Bellwater: The Springs

Featured: **Noah Pell**, Caretaker of the valley's parks and waterways. Map seed `campaign:bellwater`. Fragment: *A return ticket*.

### Elias’s letter

> Dear friend,
>
> A Festival Special. I'd half forgotten the phrase until I read it in that letter. I remember the platform crowded, and the smell of paraffin, and somebody telling me to keep the lanterns dry. I suppose that somebody was writing to Amélie's grandmother.
>
> Bellwater is next. It was a spa town once: springs, wells and gardens. Noah looks after what's left. He doesn't say much, so when he does, write it down.
>
> Yours,  
> Elias

### The town

Bellwater was built around its springs. Old stone wells stand in every lane, and the gardens between them used to draw visitors from the city. Now the wells are choked with leaves, and the gardens have gone back to bramble.

### Introduction

- **Noah:** Hm. You're the builder. Good. Bellwater doesn't need more buildings. It needs the right ones, near water.
  - *(at Friend or closer)* You again. Good. The springs remember you. So do I.
- **Noah:** The wells here are clever. Put one beside something good and it makes it better. Put it beside nothing and it sulks.
- **Noah:** Get the water working, give people green to sit in and homes near both. That's all. That's everything, really.

### Main mission

- **Get the springs flowing again** `bw-mission` · pleases Noah +2
  - All of:
    - **A Well adds 4 or more points** `bw-spring` (Give a Well a strong neighbour to double.)
      - On completion: **Noah:** That Well is running. Hear it? No? Me neither. But the numbers say it is.
    - **A Park touching 3 non-Park buildings** `bw-garden` (A garden in the middle of things.)
      - On completion: **Noah:** A garden people can't avoid. That's the only kind that survives.

### Side goals

- **2 Parks scoring 3 each** `bw-greens` · pleases Noah +1
  - On completion: **Noah:** Two full gardens. I'll need a second rake.
- **4 Houses next to a Park or Well** `bw-homes` · pleases Noah +1, Clara +1
  - On completion: **Noah:** Four homes with water or green outside. People sleep better near both. That's not poetry, it's just true.

### Personal request from Noah

- **A Park beside a Well** `bw-request` (Noah wants a garden by the oldest spring, "for the kingfishers. And for me.") · pleases Noah +2
  - On completion: **Noah:** A garden by the spring. The kingfishers will come back. Give it a week.

### Milestones

- after building 1: **Noah:** Started. Take your time. Water does.
- after building 13: **Noah:** Halfway. I saw a heron. Thought you should know.
- when “bw-spring” is met: **Elias:** Noah sent a one-line note: "Spring is running." For Noah, that's practically an essay.

### Neighbourhood reactions

- when the pattern appears (`scoring`): **Noah:** A house between two gardens. Whoever lives there will never want to leave. Good.
- when the pattern appears (`wellBonus`): **Noah:** That Well is working hard. Wells like a purpose. So do I.

### Ending

- **Restored** (main mission met): Bellwater's springs are running again. Noah has started a guided walk on Sundays. Four people came. He called it "a crowd".
- **Recovering** (not yet): The springs in Bellwater are trickling, if not quite flowing. Noah says that's how springs start. He's usually right about water.
- **Request met:** The garden by the old spring has a bench, a reed bed and, as of Tuesday, a kingfisher. Noah has not stopped looking at it.
- **Town identity reaction:**
  - *Farming town:* Noah: "Farms by the springs. Practical. The water goes somewhere useful. I can respect that."
  - *Market town:* Noah: "Lots of trade. Visitors buying things. Some of them even look at the gardens on the way past."
  - *Working town:* Noah: "Busy town. Factories, workers. Keep them off the springs and we'll get along."
  - *Garden town:* Noah: "Green everywhere. This is what Bellwater was for. I may have to sit down for a moment."
  - *Family town:* Noah: "Families. Children by the water. I'll put up a railing. Then I'll teach them the birds."
  - *Crossroads town:* Noah: "Everything connected, everything feeding everything else. Like a root system. I like it."
  - *Thriving town:* Noah: "Balanced. Water, green, homes, work. It's like a healthy pond. Nothing's winning, everything's living."
- **Elias:** P.S. Noah cleared the oldest well and found a ticket wedged in the ironwork: a Festival Special return, punched "E.M." I have it on my desk. I keep looking at it. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🏠 🏠 🏭 ⛲ 🏠
🏪 🏭 🌾 🏭 🏪
🏠 🌾 🏭 🌳 🏠
🌳 🏠 🌳 🌾 🌳
🏪 🌳 🏪 ⛲ ⛲
```

</details>

## 4. Ironwood: The Works

Featured: **Henri Dubois**, Former foreman at the Ironwood works. Map seed `campaign:ironwood`. Fragment: *Henri's mother's recipe*.

### Elias’s letter

> Dear friend,
>
> About that ticket. "E.M." is me. I was the junior porter. I punched it myself and wrote "kept for next year" because I was fourteen and certain there'd be a next year. There was, for a while. Then there wasn't.
>
> I didn't mention it sooner because it seemed silly, an old man getting sentimental over a scrap of card. Noah says it isn't silly. Noah is very persuasive for someone who barely speaks.
>
> Ironwood is next. The works made the rails for our line. Henri ran the floor there. He'll want the works running and his neighbours sleeping, and he's right on both counts.
>
> Yours, a little embarrassed,  
> Elias

### The town

Ironwood climbs a hillside of brick terraces under a row of tall chimneys. The works forged rails, tools and, for one famous year, the town bandstand. Now the gates are chained, and the terraces are half empty.

### Introduction

- **Henri:** Elias says you build towns. I built a works. Different thing. Let's see if you know the difference.
  - *(at Friend or closer)* Back for another go? Good. I've sharpened my pencil.
- **Henri:** A works needs to be together, all in one place, sharing yards. And the people who work there need homes that aren't rattling every time a press comes down.
- **Henri:** And somewhere green to eat your lunch. My mother used to say a man who eats lunch at his bench will die at his bench. She was dramatic. She was also right.

### Main mission

- **Get the works running, and the town with it** `iw-mission` · pleases Henri +2
  - All of:
    - **2 Factories side by side** `iw-quarter` (A works yard, not scattered sheds.)
      - On completion: **Henri:** Two works sharing a yard. That's how you do it. One forge, one press, one tea urn.
    - **3 Houses scoring 3 or more** `iw-rest` (Homes near Parks, away from Factories.)
      - On completion: **Henri:** Three homes where a man can actually sleep. My back thanks you. My lads' backs thank you.
    - **A Park next to a Factory** `iw-lunch` (Somewhere for the lunch break.)
      - On completion: **Henri:** A park by the works. Lunch on the grass. Mother would be smug.

### Side goals

- **No House touches a Factory** `iw-quiet` (Judged when the town is finished.) · pleases Henri +1
- **A Market touching both a Factory and a House** `iw-canteen` (A canteen between the works and the terraces.) · pleases Henri +1, Clara +1
  - On completion: **Henri:** A canteen between the works and the homes. Pasties on the way in, pasties on the way out.

### Personal request from Henri

- **A Well beside a Factory** `iw-request` (Henri wants water for the quench tanks, "so we stop borrowing it from the duck pond".) · pleases Henri +2
  - On completion: **Henri:** Water for the quench. The ducks can have their pond back. They've been very patient.

### Milestones

- after building 1: **Henri:** Right. Measure twice, place once. Go on then.
- when “iw-quarter” is met: **Elias:** Henri telephoned to say the works gate is open. He hung up before I could reply. I think he was emotional.
- after building 18: **Henri:** Coming along. Not bad. I'd hire you. Probationary.

### Neighbourhood reactions

- when the pattern appears (`touching`): **Henri:** That house is up against the works. Whoever lives there will hear every shift change. I did, for twenty years.
- when the pattern appears (`group`): **Henri:** Three works in one yard! Now that's a works. That's a proper works.

### Ending

- **Restored** (main mission met): The Ironwood gates are open and the chimneys are breathing again. Henri walked the terraces at dusk and didn't hear a single press through a single wall.
- **Recovering** (not yet): The works is ticking over, though Ironwood isn't settled yet. Henri says machines need running in, and so do towns.
- **Request met:** The quench tanks have their own Well now. Henri held a small ceremony. The ducks attended.
- **Town identity reaction:**
  - *Farming town:* Henri: "Farms in Ironwood? Never thought I'd see it. Then again, the lads do eat."
  - *Market town:* Henri: "Shops and stalls everywhere. We make it, they sell it. That's a fair arrangement."
  - *Working town:* Henri: "A working town. A proper one. That's what Ironwood is and always was. Thank you for remembering."
  - *Garden town:* Henri: "More green than I'd have planned. But I ate my lunch under a tree yesterday and nobody shouted at me. I could get used to it."
  - *Family town:* Henri: "The terraces are full. Kids on the steps. Washing on the lines. That's the sound of a town, that is."
  - *Crossroads town:* Henri: "Everything joined to everything. Like a good machine. Each bit making the next bit work."
  - *Thriving town:* Henri: "Work, homes, green, trade, all of it pulling together. That's not a town, that's a well-run shop floor."
- **Elias:** P.S. Henri found his mother's recipe pinned in the canteen: "Lanthorn loaves", baked for the Festival train. Lanthorn means lantern. "…HORN VALE" on the banner. I think the valley had a name, and I think I used to know it. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🏠 🌳 🏪 🏠 🌾
🏠 🏪 ⛲ 🌳 🏠
🌳 🏭 🏪 🏭 🌾
🏠 🏪 ⛲ 🌾 🌾
🌾 🏠 ⛲ 🏭 🏭
```

</details>

## 5. Market Cross: Where the Roads Meet

Featured: **Sofia Arandi**, Travelling trader at Market Cross. Map seed `campaign:marketcross`. Fragment: *A Festival invitation*.

### Elias’s letter

> Dear friend,
>
> Lanthorn. Lantern. Of course. The Festival of Lights, the lanterns on the platform, the bread pricked in a lantern pattern. "…horn Vale" was "Lanthorn Vale", I'm nearly sure. It's on the tip of my tongue and has been for forty years.
>
> Market Cross is next: the crossroads at the middle of the valley, where every road and the railway meet. Sofia has traded there every autumn since before you were born. She'll want the stalls back. She'll also want to haggle with you. Let her win.
>
> Yours, with a dictionary open on the table,  
> Elias

### The town

Market Cross sits where four roads and the railway meet. It used to be the loudest place in the valley: carts, stalls, music, arguments about turnips. These days it's Sofia's cart, one man selling spoons and a lot of echo.

### Introduction

- **Sofia:** A planner! Excellent. I've been waiting at this crossroads for thirty years for someone to fill it back up.
  - *(at Friend or closer)* Darling, you came back! I saved you the good spot. Well, all the spots are good. They're empty.
- **Sofia:** A market isn't about having lots of stalls. It's about what's next to them. A stall surrounded by variety sells everything; a stall surrounded by more stalls sells nothing to no one.
- **Sofia:** Give me markets that see a bit of everything. And put one on the edge of town, so travellers spot it from the road.

### Main mission

- **Bring the crossroads market back** `mc-mission` · pleases Sofia +2
  - All of:
    - **A Market with 4 different neighbour types** `mc-bazaar` (One stall that sees everything.)
      - On completion: **Sofia:** Four kinds of neighbour around one stall! That's a proper bazaar. I'm going to need more ribbon.
    - **Markets score 14 points** `mc-trade` (All Markets together.)
      - On completion: **Sofia:** Fourteen points of trade! The spoon man has hired an assistant.

### Side goals

- **2 Markets next to a House** `mc-custom` · pleases Sofia +1, Clara +1
  - On completion: **Sofia:** Customers living right next door. Bless them. They always forget something.
- **A Well doubles a Market** `mc-fountain` (A Well beside a Market that is its best neighbour.) · pleases Sofia +1, Elias +1
  - On completion: **Sofia:** A fountain by the stalls. People stop to drink and stay to buy. Oldest trick there is.

### Personal request from Sofia

- **A Market on the edge of town** `mc-request` (Sofia wants a stall travellers can see from the road.) · pleases Sofia +2
  - On completion: **Sofia:** A stall right by the road! Every cart that passes will see it. I'm going to wave at all of them.

### Milestones

- after building 1: **Sofia:** Open for business! Well. Open for planning business.
- after building 13: **Sofia:** Halfway! A cart from over the hill just asked for directions. Directions! To here!
- when “mc-bazaar” is met: **Elias:** Sofia says the crossroads is loud again. She sounded hoarse. From shouting prices, I assume.

### Neighbourhood reactions

- when the pattern appears (`group`): **Sofia:** Two stalls side by side. They'll compete. Competition is fun, but variety pays better.

### Ending

- **Restored** (main mission met): Market Cross is loud again. Carts from three valleys stopped on Saturday, and Sofia sold her last ribbon to a man who didn't need ribbon.
- **Recovering** (not yet): The crossroads is busier than it was, though not yet the roaring market Sofia remembers. "It's a murmur," she says. "Murmurs grow."
- **Request met:** Sofia set up her own stall by the road. She waves at every cart. Most of them wave back. Some of them stop.
- **Town identity reaction:**
  - *Farming town:* Sofia: "Fields round the crossroads! Fresh produce at every stall. The travellers are thrilled; they've had nothing but biscuits for days."
  - *Market town:* Sofia: "A market town. A real one. I can hear it. Oh, I can hear it. Give me a moment."
  - *Working town:* Sofia: "Workshops at the crossroads. Tools, rails, bandstands. The carts leave heavier than they arrive. Excellent for trade."
  - *Garden town:* Sofia: "Gardens at the crossroads. Travellers stop to rest and end up staying for lunch. Very good for business, darling."
  - *Family town:* Sofia: "So many families! Children running between the stalls. I've started selling sweets. Strictly for the economy."
  - *Crossroads town:* Sofia: "Everything connects to everything. That's what a crossroads is for! You understood it better than the people who named it."
  - *Thriving town:* Sofia: "A little of everything and everyone. That's the best kind of market. That's the best kind of anything."
- **Elias:** P.S. Sofia found an old Festival invitation in her ribbon tin. "The Special leaves Market Cross at six." She says a porter boy used to shout the times through a tin cone. She remembers him being very serious. I was. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🌾 🏪 ⛲ 🌾 🏠
🏠 🌳 🌾 🏭 🏠
🏪 🏭 🏪 🏠 🌾
🏠 🏭 🌳 🏠 🌳
🌾 🏭 ⛲ ⛲ 🏪
```

</details>

## 6. Fernhill: The Wood and the Road

Featured: **Noah Pell**, Caretaker of the valley's parks and waterways. Map seed `campaign:fernhill`. Fragment: *Half a map*.

### Elias’s letter

> Dear friend,
>
> Sofia was right about the tin cone. I made it from a cocoa tin. It was very effective and gave me a headache every Festival.
>
> Fernhill is the last town before the station. It sits on the edge of the old wood, and everyone has an opinion about how much of the wood to keep. Noah has the strongest opinion and the fewest words to express it. Help him find the balance.
>
> Yours, nearly home,  
> Elias

### The town

Fernhill is a hill village at the edge of the old beech wood. The railway cutting runs right through it. The village grew up between the wood and the line, and it has argued with both ever since.

### Introduction

- **Noah:** Fernhill. My favourite and my worst. People here want to build and people here want to keep the wood. Both are right.
  - *(at Friend or closer)* Back to Fernhill. Good. The wood's been waiting. Not impatiently. Woods don't do impatience.
- **Noah:** What I want is simple: one proper stretch of green, all joined up, so the deer can get from one end to the other. Homes beside it. Work away from it.
- **Noah:** And a corner left wild. Just one. For no reason at all. That's the reason.

### Main mission

- **Keep the wood and grow the village** `fh-mission` · pleases Noah +2
  - All of:
    - **3 Parks joined together** `fh-wood` (A green corridor, not scattered lawns.)
      - On completion: **Noah:** Joined up. A deer could walk the whole length without crossing a road. That's the whole point.
    - **3 Houses next to a Park** `fh-edge` (Homes along the edge of the wood.)
      - On completion: **Noah:** Three homes on the edge of the wood. They'll hear owls. Lucky them.

### Side goals

- **No Factory touches a Park** `fh-buffer` (Judged when the town is finished.) · pleases Noah +1, Henri +1
- **A Well beside a Park** `fh-pond` · pleases Noah +1
  - On completion: **Noah:** A well at the edge of the green. Something to drink, something to watch. The robins approve.

### Personal request from Noah

- **A Park in a corner** `fh-request` (Noah wants one corner of the map left wild.) · pleases Noah +2
  - On completion: **Noah:** A wild corner. Nobody will mow it. I've put up a sign that says "Please don't." I'm quite pleased with the sign.

### Milestones

- after building 1: **Noah:** Begun. The wood is listening. So am I.
- when “fh-wood” is met: **Elias:** Noah sent a feather in an envelope. No note. I'm choosing to read it as "the corridor is finished".
- after building 20: **Noah:** Five plots left. You can see the station from here, if you squint.

### Neighbourhood reactions

- when the pattern appears (`hub`): **Noah:** A garden with neighbours on every side. Busy garden. It'll be fine. Gardens are tougher than people think.
- when the pattern appears (`touching`): **Noah:** That Factory is right up against the green. The wood will notice. I'm only saying.

### Ending

- **Restored** (main mission met): Fernhill kept its wood and found room to grow. On the first evening Noah walked the green corridor end to end and counted three deer, two owls and one very surprised hedgehog.
- **Recovering** (not yet): Fernhill is greener than it was and busier than it was, though the balance isn't settled. Noah says that's Fernhill: always arguing, always alive.
- **Request met:** The wild corner has a sign: "Please don't." Nobody has. A fox moved in on Thursday.
- **Town identity reaction:**
  - *Farming town:* Noah: "Fields up to the wood's edge. Hedgerows between them. The birds like hedgerows. I like the birds."
  - *Market town:* Noah: "Busy little market at the edge of the wood. People come for bread and stay for a walk. That's a fair trade."
  - *Working town:* Noah: "Lots of work for a wood village. As long as the chimneys face the road and not the trees, I'll make peace with it."
  - *Garden town:* Noah: "Green. All the way through. I don't have a word for how this feels. I'll find one. Give me a year."
  - *Family town:* Noah: "Families on the edge of the wood. Children who know what an owl sounds like. That's worth more than anything I could plant."
  - *Crossroads town:* Noah: "Everything joined: homes, green, water, work. Like the wood, really. Roots under everything."
  - *Thriving town:* Noah: "Balanced. Built and wild at the same time. I didn't think Fernhill could do it. You did."
- **Elias:** P.S. Noah sent half a map, torn from his bird book. Seven stations: every town you've helped. Across the top it says "LANTH—", and in the margin there's a child's handwriting I know very well, because it's mine. Come to Old Station. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🏠 🌾 🏭 🏠 🌳
🏭 🏭 🏠 🏭 🏠
⛲ 🌾 🌾 🌾 ⛲
🏪 🏪 🏪 🌳 🌳
🏪 🌾 🏠 🏠 🌳
```

</details>

## 7. Old Station: The Festival of Lights

Featured: **Elias Marlow**, Retired stationmaster of Old Station. Map seed `campaign:oldstation`. Fragment: *The last timetable*.

### Elias’s letter

> Dear friend,
>
> "I will run it again when I'm stationmaster." I wrote that at fourteen. I became stationmaster at forty-one. By then there was nothing left to run, and I suppose I stopped reading my own margins.
>
> Old Station was the heart of the valley: every line came here, every Festival ended here. If it's to be the valley's centre again, it needs a bit of everything that the other six towns taught you.
>
> I've wound the platform clock. I've dusted the lanterns. I don't know if a train will come. But I'd like to be ready, just in case.
>
> Yours, waiting on the platform,  
> Elias

### The town

Old Station is a town built around a railway station: a long platform, a ticket office with a glass-framed timetable, a goods yard and a square where the Festival used to end. The clock still keeps perfect time. Elias makes sure of it.

### Introduction

- **Elias:** Welcome to Old Station. I'd offer you a ticket, but the machine only takes old money and I've run out.
  - *(at Friend or closer)* Back on the platform. Good. I've kept the lanterns dry. Old habits.
- **Elias:** This town has to be a little of every town: homes like Willowbrook, wells like Bellwater, a market like Market Cross. All of it, in one place, working together.
- **Elias:** And one more thing. A well in front of a house, any house. When I was a boy the stationmaster's house had a pump outside, and I used to fill the lanterns there. I'd like someone to have that again.

### Main mission

- **Make Old Station the valley's heart** `os-mission` · pleases Elias +2
  - All of:
    - **Reach 85 points** `os-centre` (A thriving regional centre.)
      - On completion: **Elias:** Eighty-five. That's a busier town than Old Station was on its best day. Please don't tell the old stationmaster. Well. He's me. Don't tell me.
    - **A Well with 3 different neighbour types** `os-junction` (The pump in the square, where every road meets.)
      - On completion: **Elias:** The well in the square, with all sorts round it. That's where we'll light the first lantern.
    - **A row with 5 different building types** `os-platform` (One platform, one stop for every kind of town.)
      - On completion: **Elias:** A row with a little of everything. Like the platform on Festival night: everyone, all at once.

### Side goals

- **Every building type scores** `os-everyone` (Every kind of building earns at least 1 point overall.) · pleases Clara +1, Amélie +1, Noah +1
  - On completion: **Elias:** Everyone's contributing. Every kind of building pulling its weight. The whole valley in one town.
- **A House scoring 5 or more** `os-home` · pleases Amélie +1, Clara +1
  - On completion: **Elias:** A house that scores five! Between two gardens, I expect. Whoever lives there will be very happy, and very hard to get out of bed.

### Personal request from Elias

- **A Well doubles a House** `os-request` (Elias wants a pump outside a home, like the one he filled lanterns at as a boy.) · pleases Elias +2
  - On completion: **Elias:** A pump outside someone's front door. I'll go and fill a lantern there tonight. Just the one. For old times.

### Milestones

- after building 1: **Elias:** The first building at Old Station in thirty-one years. I've noted the time. 4:17. Of course I have.
- after building 13: **Clara:** We've all come up for the day. Amélie brought the goat. Noah brought binoculars. Elias keeps checking his watch.
- after building 23: **Elias:** Two plots left. I can hear something down the line. I'm not going to say what. I don't want to jinx it.

### Neighbourhood reactions

- when the pattern appears (`scoring`): **Amélie:** That house is between two gardens! I want to live there. Can I live there? The goat can stay with Noah.

### Ending

- **Restored** (main mission met): The lanterns are lit along the platform. Down the line, round the bend, comes the sound Elias has been waiting forty years to hear.
- **Recovering** (not yet): Old Station has lights in its windows again, even if the square isn't quite the heart of the valley yet. Elias winds the clock and says, "Soon."
- **Request met:** There's a pump outside a house by the platform. Elias filled one lantern there and carried it, very carefully, to the end of the line.
- **Town identity reaction:**
  - *Farming town:* Elias: "The goods yard's full of grain carts again. We used to send flour all down the line. Seems we will again."
  - *Market town:* Elias: "The station square is a market! Exactly as it was on Festival nights. Sofia says she's staying until spring."
  - *Working town:* Elias: "The goods yard is working. Rails going out, coal coming in. It's noisy and smoky and I've missed it terribly."
  - *Garden town:* Elias: "Gardens all round the platform. When I was a porter, the stationmaster grew roses by the ticket office. Seems we've outdone him."
  - *Family town:* Elias: "Families on the platform. Children asking when the train comes. I've told them six. I've always told them six."
  - *Crossroads town:* Elias: "Everything connects at Old Station again. Which is what a station is: the place where everything meets."
  - *Thriving town:* Elias: "A little of everything, and all of it working together. That's what this valley was. That's what it is again."
- **Elias:** P.S. Behind the timetable in the ticket office was the other half of Noah's map. Put together, the title reads in full. I'd forgotten. Or I'd stopped saying it. I won't now. — E.

<details><summary>One layout that meets every goal on this map</summary>

```
🌾 🏭 ⛲ 🏠 ⛲
🌳 🏭 🏪 🌳 🏠
🏠 🏪 🌾 🏭 🌳
🏪 🌳 🌳 🏪 🏠
🌾 🏭 🏠 🏠 🌾
```

</details>

## Finale: The Festival of Lights

It's six o'clock at Old Station.

The platform is full. Clara has brought a chair from the shop. Amélie has brought forty loaves and a goat. Henri has brought a bench he made himself, perfectly level. Sofia has brought ribbon for everyone. Noah has brought nothing and is quietly holding the most lanterns.

Elias checks his watch. Then he puts it away, because for once he doesn't need it.

Round the bend, slow and bright, comes the Festival Special. Every carriage has a lantern in the window. Every town down the line has lit its own.

Elias props the two halves of the map against the ticket-office window. Together they read: **Lanthorn Vale**.

Nobody makes a speech. Elias tries, gets as far as "Well," and then just waves the train in.

The lanterns go up one by one, all the way down the valley.

- All seven towns are restored, and every one of them is lit.
- 4 of 7 towns are fully restored. The others are lit anyway. Elias says that's what festivals are for.

Farewells (by friendship: up to Acquaintance / Friend–Close friend / Kindred spirit):

- **Clara:** Clara nods at you, which from Clara is a hug. / Clara hands you the good string. "For next year." / Clara hugs you, briefly, and denies it afterwards.
- **Amélie:** Amélie waves a loaf at you. / Amélie saves you the first slice of lanthorn loaf. / Amélie has named the goat's new kid after you. You're not sure how to feel.
- **Noah:** Noah raises one lantern in your direction. / Noah points out an owl on the signal post, just for you. / Noah stands next to you and says, "Good." It covers everything.
- **Henri:** Henri gives you a short, approving nod. / Henri shakes your hand. Your hand will recover. / Henri tells you about his mother's bread. He's never told anyone.
- **Sofia:** Sofia blows you a kiss from across the platform. / Sofia ties a ribbon round your wrist: "Market Cross colours." / Sofia has put you on her map in gold ink. Nobody else is in gold.
- **Elias:** Elias shakes your hand. "Thank you." / Elias gives you the ticket punched "E.M.". "It's next year," he says. / Elias gives you his old porter's cap. It still doesn't fit anyone.

## Fragments

1. **The photograph.** A sepia photograph, found behind the till in Clara's shop, curled at the corners. A crowd on a station platform at dusk, every hand holding a paper lantern. A banner over the platform is torn away except for its last letters: "…HORN VALE". At the front, a skinny boy in an oversized porter's cap grins at the camera. *Elias says the platform is Old Station; he'd know the clock anywhere. He goes quiet about the boy.*
2. **A letter from the mill.** A folded letter in Amélie's grandmother's recipe box, addressed to "the Festival Committee". "We shall send forty loaves and two barrels of apple cider for the Festival Special, as every year. Tell the young porter he may have the first cup if he keeps the lanterns dry this time." *So the Festival had a train of its own. Every town sent something along the line to Old Station.*
3. **A return ticket.** A small card ticket, wedged in the ironwork of an old Bellwater well that Noah cleared. Printed: "FESTIVAL SPECIAL · ANY STATION TO OLD STATION · RETURN". Punched by hand with the initials "E.M." and the words "Kept for next year". *Noah turns it over twice and says nothing. Then: "E.M. Who do we know with those initials?"*
4. **Henri's mother's recipe.** A recipe card pinned inside the door of the Ironwood works canteen, spotted with old flour. "Lanthorn loaves: enough for the works and the train. Bake them flat, prick them in a lantern pattern, and keep one back for the porter boy, who never eats." Under the title, someone has pencilled "the whole valley's bread". *Lanthorn: an old word for lantern. Henri says his mother always called it "the valley bread", as if the valley had a name of its own.*
5. **A Festival invitation.** A printed invitation lining the bottom of Sofia's oldest ribbon tin. "The towns of the valley invite you to the Festival of Lights. Bring a lantern. Bring a neighbour. The Special leaves Market Cross at six. Admit one, and whoever you can carry." *Sofia remembers the crossroads full of lanterns waiting for the train. She was nine. She remembers a porter boy shouting the times, very seriously, through a tin cone.*
6. **Half a map.** The torn left half of a railway map, used as a bookmark in Noah's bird book at Fernhill. Seven stations along one line, all of them the towns you've rebuilt. The title is torn: "LANTH—". In the margin, a child's handwriting: "I will run it again when I'm stationmaster. — E." *Noah gives it to you rather than to Elias. "He should get it from you," he says. "And he should get the other half too."*
7. **The last timetable.** A timetable in a glass frame in the Old Station ticket office, with the other half of the map tucked behind it. "Lanthorn Vale Railway. Festival Special: all stations, six until late." It's signed by the stationmaster and, in careful capitals beneath, "and E. Marlow, junior porter, who will keep it until it runs again." *Elias was the boy in the photograph, the porter who kept the lanterns dry, the one who punched his own ticket for next year. The valley's name was Lanthorn Vale. He kept it waiting.*
