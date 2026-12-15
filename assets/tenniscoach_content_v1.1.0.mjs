// src/lib/tennis/content.ts
var PROS = {
  federer: {
    id: "federer",
    name: "Roger Federer",
    idea: "Prepare early enough that the swing itself can stay unhurried. A smaller takeback and a full finish beat a rushed, muscled racquet head.",
    apply: "Start the unit turn as the ball crosses the net. If the racquet is still going back at the bounce, you are late."
  },
  nadal: {
    id: "nadal",
    name: "Rafael Nadal",
    idea: "Heavy topspin is a low-to-high path driven by the legs. The racquet face stays closed relative to that path. It is not a wrist flick.",
    apply: "Brush up the back of the ball and let the finish arrive only after the racquet has accelerated upward."
  },
  djokovic: {
    id: "djokovic",
    name: "Novak Djokovic",
    idea: "The split step is a timing device. Land as the opponent strikes so the first move is already loaded.",
    apply: "On returns, split as the toss peaks or the racquet drops \u2014 not after contact has already happened."
  },
  serena: {
    id: "serena",
    name: "Serena Williams",
    idea: "The serve is a throw. Build a trophy pose, bend the knees, let the racquet drop, then extend up the ball.",
    apply: "Place the toss in front of the hitting shoulder. A toss that dies behind the head makes you muscle the ball."
  },
  alcaraz: {
    id: "alcaraz",
    name: "Carlos Alcaraz",
    idea: "The first step after the split is explosive, and the swing shape is chosen before the bounce: heavy, flatter, or shorter.",
    apply: "Call the pattern early \u2014 crosscourt or inside-out \u2014 instead of deciding at contact."
  },
  sinner: {
    id: "sinner",
    name: "Jannik Sinner",
    idea: "Take the racquet back early and swing through a stable contact point out in front. Depth comes before decoration.",
    apply: "Meet the ball ahead of the front hip and send it deep before you try to add angle."
  },
  swiatek: {
    id: "swiatek",
    name: "Iga \u015Awi\u0105tek",
    idea: "A heavy forehand sits on an athletic base, and the intensity between points matches the intensity of the swing.",
    apply: "Recover to a ready hop before you watch the ball. The next shot is the point."
  },
  graf: {
    id: "graf",
    name: "Steffi Graf",
    idea: "An inside-out forehand and a biting slice can run the court without a huge backswing.",
    apply: "Use the slice to change height \u2014 skid it at the shoes \u2014 then step in when the reply sits up."
  },
  sampras: {
    id: "sampras",
    name: "Pete Sampras",
    idea: "A kick serve that climbs into the backhand, followed by the first volley, is a complete point shape.",
    apply: "Aim the second serve up the backhand side and take one step inside the baseline as you land."
  },
  agassi: {
    id: "agassi",
    name: "Andre Agassi",
    idea: "Take the ball early. A compact swing on the rise steals time from the other player.",
    apply: "On returns, shorten the backswing and step forward. Contact in front beats a pretty late swing."
  },
  navratilova: {
    id: "navratilova",
    name: "Martina Navratilova",
    idea: "A volley is a punch from the shoulder, not a swing. Continental grip, split step, racquet still at contact.",
    apply: "Turn the shoulders, step to the ball, and stop the racquet head in front of the front shoulder."
  },
  venus: {
    id: "venus",
    name: "Venus Williams",
    idea: "First-serve pace comes from a long lever and full extension, then balance that keeps moving forward.",
    apply: "Reach up the ball. If you fall backward, the toss was too far behind you."
  },
  barty: {
    id: "barty",
    name: "Ashleigh Barty",
    idea: "Disguise starts with one preparation. Slice, drive, and drop can share a backswing until late.",
    apply: "Hold the high takeback an extra beat, then either drive through or carve down."
  },
  mcenroe: {
    id: "mcenroe",
    name: "John McEnroe",
    idea: "Touch at the net is a quiet hand on a continental grip. On a low ball the racquet head does not drop below the wrist.",
    apply: "Bend the knees to the ball. Do not scoop the racquet head under a low volley."
  },
  wawrinka: {
    id: "wawrinka",
    name: "Stan Wawrinka",
    idea: "The one-handed backhand loads the back hip, then the arm extends through contact toward the target.",
    apply: "Keep the front shoulder from popping up. The finish is long, not a whip across the chest."
  },
  borg: {
    id: "borg",
    name: "Bj\xF6rn Borg",
    idea: "Repeatable heavy topspin, plus a routine between points, beats a string of hero shots.",
    apply: "Use the same breath-and-bounce routine before every serve. Let the rally shape do the work."
  },
  evert: {
    id: "evert",
    name: "Chris Evert",
    idea: "Depth and early preparation make consistency look plain. The racquet is ready before the bounce.",
    apply: "Aim a racquet-length inside the lines until you can hit that target twenty times."
  },
  king: {
    id: "king",
    name: "Billie Jean King",
    idea: "The shot is the movement. Serve-and-volley and approach patterns are footwork patterns first.",
    apply: "Decide to come in before you hit the approach. The feet start forward as the racquet goes back."
  },
  ashe: {
    id: "ashe",
    name: "Arthur Ashe",
    idea: "Placement beats extra pace when the margin is small. Change the serve location before you add speed.",
    apply: "Pick one target the size of a racquet \u2014 body, backhand, or wide \u2014 and ignore how hard it felt."
  },
  seles: {
    id: "seles",
    name: "Monica Seles",
    idea: "Two-handed power on both sides lets you take the ball early and own the baseline.",
    apply: "Step around the backhand only when the ball is short. Otherwise strike the two-hander out in front."
  },
  gauff: {
    id: "gauff",
    name: "Coco Gauff",
    idea: "Defense turns into offense when the first reply is deep and the feet are already recovering.",
    apply: "On a stretched ball, send it high and deep, then take two recovery steps before the next split."
  },
  osaka: {
    id: "osaka",
    name: "Naomi Osaka",
    idea: "A simple first strike \u2014 one serve or one return \u2014 aimed at a big target starts the point on your terms.",
    apply: "Keep one serve target for a whole game. Do not rebuild the motion between points."
  },
  murray: {
    id: "murray",
    name: "Andy Murray",
    idea: "The slice and the lob are court-position tools. Change height when you cannot change pace.",
    apply: "If you are pushed deep, lift the ball crosscourt and buy the recovery step."
  }
};
function pose(p) {
  return {
    hipYaw: 0,
    shYaw: 0,
    bend: 14,
    tilt: 0,
    knee: 22,
    weight: 0.5,
    stance: 0.5,
    stepZ: 0,
    front: 1,
    rElev: 42,
    rOut: 48,
    rElbow: 62,
    rLag: 12,
    oElev: 42,
    oOut: 48,
    oElbow: 58,
    ball: 0,
    ballX: 0.15,
    ballY: 1.2,
    ballZ: 0.7,
    pair: 0,
    ...p
  };
}
function lv(beginner, intermediate, advanced) {
  return { beginner, intermediate, advanced };
}
var readyPose = pose({
  knee: 24,
  rElev: 102,
  rOut: 24,
  rElbow: 10,
  rLag: 0,
  oElev: 90,
  oOut: 18,
  oElbow: 14
});
var STROKES = [
  {
    id: "forehand",
    name: "Forehand",
    short: "FH",
    seconds: 1.7,
    blurb: "The rally shot. Unit turn, racquet drop, contact out front, finish over the shoulder.",
    grip: "Eastern or semi-western",
    phases: [
      {
        id: "fh-ready",
        name: "Ready",
        at: 0,
        cue: "Knees soft, racquet up in front, weight even.",
        checks: [
          "Feet just outside the shoulders",
          "Racquet head near chest height, not by the back knee",
          "Eyes on the incoming ball, not the strings"
        ],
        tip: "Ready is a launch position. You leave it as soon as you read the ball.",
        mistake: "Standing tall with a hanging racquet, then starting late.",
        pro: "evert",
        levels: lv(
          "Copy this shape before every ball you feed.",
          "Return to it after each shot, not only at the start of the point.",
          "Hop into it so the split is already loaded."
        ),
        pose: readyPose
      },
      {
        id: "fh-split",
        name: "Split",
        at: 0.12,
        cue: "Small hop. Land as the other racquet strikes.",
        checks: ["Both feet leave the ground a little", "Land balanced, wider than ready", "Racquet stays in front"],
        tip: "The split is timing, not height. A quiet hop beats a jump.",
        mistake: "Split after the ball has bounced on your side.",
        pro: "djokovic",
        levels: lv(
          "Say 'hop' out loud when your partner's racquet moves.",
          "Land on the balls of the feet, ready to push either way.",
          "Time the landing to their contact, then the first step is free."
        ),
        pose: pose({ knee: 36, stance: 0.62, rElev: 96, rOut: 28, rElbow: 12, rLag: 0, oElev: 84, oOut: 20, oElbow: 14 })
      },
      {
        id: "fh-turn",
        name: "Unit turn",
        at: 0.32,
        cue: "Turn hips and shoulders together. Racquet goes back with them.",
        checks: [
          "Chest points toward the sideline",
          "Off hand stays out so the shoulders cannot fly open",
          "Weight settles onto the outside foot"
        ],
        tip: "The turn is the preparation. The swing has not started yet.",
        mistake: "Only the arm goes back. The chest still faces the net.",
        pro: "federer",
        levels: lv(
          "Turn until you can see the side fence over your front shoulder.",
          "Keep the off hand pointing along the incoming ball.",
          "Shape the turn for the pattern you already chose."
        ),
        pose: pose({
          hipYaw: 48,
          shYaw: 22,
          knee: 30,
          weight: 0.28,
          stance: 0.55,
          rElev: 112,
          rOut: 108,
          rElbow: 22,
          rLag: 6,
          oElev: 62,
          oOut: 18,
          oElbow: 28
        })
      },
      {
        id: "fh-load",
        name: "Racquet drop",
        at: 0.5,
        cue: "Let the racquet head fall as the knees load.",
        checks: ["Racquet head is below the hand", "Back knee is bent", "Hands have not rushed forward yet"],
        tip: "The drop creates the low-to-high path. Do not paint it with the wrist.",
        mistake: "Casting the racquet head out behind you so the path is flat and late.",
        pro: "nadal",
        levels: lv(
          "Feel the butt cap point roughly at the ball.",
          "Load the outside leg, then push \u2014 do not dip and stay there.",
          "Match the depth of the drop to the height of the ball."
        ),
        pose: pose({
          hipYaw: 42,
          shYaw: 16,
          knee: 42,
          weight: 0.34,
          bend: 18,
          // AUDIT: elev 36 laid the head on the court. The drop stays below the hand, off the ground.
          rElev: 86,
          rOut: 95,
          rElbow: 64,
          rLag: 16,
          oElev: 50,
          oOut: 10,
          oElbow: 24
        })
      },
      {
        id: "fh-slot",
        name: "Forward",
        at: 0.64,
        cue: "Hips start the swing. Hands follow. Step toward the ball.",
        checks: ["Front foot is down", "Racquet is still lagging the hand", "Chest is opening toward the net"],
        tip: "If the arm beats the hip, the ball will be late and short.",
        mistake: "Stepping away from the ball and reaching.",
        pro: "sinner",
        levels: lv(
          "Step with the front foot before the racquet comes through.",
          "Keep space between the elbow and the ribs.",
          "The slot is where pace is stored. Do not release it early."
        ),
        pose: pose({
          hipYaw: 12,
          shYaw: 4,
          knee: 30,
          weight: 0.62,
          stepZ: 0.34,
          rElev: 78,
          rOut: 55,
          rElbow: 28,
          rLag: 18,
          oElev: 36,
          oOut: 20,
          oElbow: 40
        })
      },
      {
        id: "fh-contact",
        name: "Contact",
        at: 0.76,
        cue: "Meet the ball out in front of the front hip.",
        checks: [
          "Arm is extending, not locked and stiff",
          "Ball is ahead of the body, not beside the back hip",
          "Strings are moving up the back of the ball"
        ],
        tip: "Contact is a window in front of you. Miss the window and the rest of the swing cannot save it.",
        mistake: "Letting the ball travel back until it is beside you.",
        pro: "sinner",
        levels: lv(
          "Stop the feed and freeze at contact. Check the ball is in front.",
          "Aim three feet inside the opposite baseline.",
          "Adjust height: earlier and lower for a flatter ball, later-rise for heavier spin."
        ),
        pose: pose({
          hipYaw: -8,
          shYaw: -12,
          knee: 24,
          weight: 0.74,
          stepZ: 0.4,
          bend: 12,
          rElev: 78,
          rOut: 28,
          rElbow: 22,
          rLag: 4,
          oElev: 28,
          oOut: 30,
          oElbow: 36,
          ball: 2
        })
      },
      {
        id: "fh-extend",
        name: "Extension",
        at: 0.88,
        cue: "Racquet keeps going out toward the target, then up.",
        checks: ["The arm is long", "Chest faces the net", "Weight is on the front foot"],
        tip: "Extension is what makes depth. Stopping at the ball dumps the shot short.",
        mistake: "Pulling the racquet across the body right at contact.",
        pro: "alcaraz",
        levels: lv(
          "Finish the swing even on easy feeds.",
          "Point the strings at the target for a moment after the hit.",
          "Change only the finish height when you want more or less spin."
        ),
        pose: pose({
          hipYaw: -24,
          shYaw: -22,
          knee: 20,
          weight: 0.8,
          stepZ: 0.38,
          rElev: 108,
          rOut: 4,
          rElbow: 16,
          rLag: -6,
          oElev: 22,
          oOut: 40,
          oElbow: 30
        })
      },
      {
        id: "fh-finish",
        name: "Finish",
        at: 1,
        cue: "Racquet wraps over the opposite shoulder. Recover.",
        checks: ["Racquet is up, not stuck at the hip", "You can see the court", "The outside foot is ready to push back"],
        tip: "The finish is the receipt. Then get back to ready before you admire it.",
        mistake: "Watching the ball with the racquet still over the shoulder.",
        pro: "swiatek",
        levels: lv(
          "Hold the finish for one second on shadow swings.",
          "One recovery step starts before the ball crosses the net.",
          "The finish matches the pattern: higher for heavy, longer for flatter."
        ),
        pose: pose({
          hipYaw: -38,
          shYaw: -28,
          knee: 18,
          weight: 0.66,
          stepZ: 0.28,
          rElev: 150,
          rOut: -30,
          rElbow: 28,
          rLag: 4,
          oElev: 18,
          oOut: 20,
          oElbow: 40
        })
      }
    ]
  },
  {
    id: "backhand2",
    name: "Two-handed backhand",
    short: "2BH",
    seconds: 1.65,
    blurb: "Both hands on the racquet. Turn the front shoulder, contact in front, finish over the hitting shoulder.",
    grip: "Bottom hand continental, top hand semi-western",
    phases: [
      {
        id: "bh2-ready",
        name: "Ready",
        at: 0,
        cue: "Same ready shape. Both hands already on the handle.",
        checks: ["Top hand is above the bottom hand", "Elbows soft", "Racquet head up"],
        tip: "Do not regrip after the bounce. The hands are set in the ready position.",
        mistake: "Finding the top hand as the ball arrives.",
        pro: "seles",
        levels: lv(
          "Keep both hands on the racquet between shots.",
          "The bottom hand guides the path. The top hand supplies the drive.",
          "A one-hand release is a choice, not a slip."
        ),
        // AUDIT: readyPose is shared with one-handed shots. Copy it and pin both hands on the handle.
        pose: { ...readyPose, pair: 1 }
      },
      {
        id: "bh2-split",
        name: "Split",
        at: 0.12,
        cue: "Hop, then the front shoulder starts to turn.",
        checks: ["Land balanced", "Hands stay together", "You can still move either way"],
        tip: "Read backhand early. The unit turn is the other direction from the forehand.",
        mistake: "Running first and turning the shoulders after you arrive.",
        pro: "djokovic",
        levels: lv(
          "Call 'backhand' as soon as you see it.",
          "The split faces the net. The turn happens after you land.",
          "On a wide ball, split and go. Do not admire the grip."
        ),
        // AUDIT: this pose used to inherit the low default arm and drop the racquet on the court during the hop.
        pose: pose({
          knee: 36,
          stance: 0.6,
          rElev: 100,
          rOut: 28,
          rElbow: 16,
          rLag: 2,
          oElev: 96,
          oOut: 20,
          oElbow: 18,
          pair: 1
        })
      },
      {
        id: "bh2-turn",
        name: "Unit turn",
        at: 0.34,
        cue: "Front shoulder points at the side fence. Racquet goes with it.",
        checks: ["Back hip is loaded", "Both hands still on the grip", "Racquet head is up, not dropped yet"],
        tip: "A short turn that is early beats a huge turn that is late.",
        mistake: "Arming the racquet across without turning the chest.",
        pro: "evert",
        levels: lv(
          "Turn until the front shoulder hides the net.",
          "Keep the racquet in front of the chest during the turn.",
          "Load the outside leg so the uncoil has somewhere to come from."
        ),
        // AUDIT: head was sinking to knee height while the cue still says the racquet stays up.
        pose: pose({
          hipYaw: -52,
          shYaw: -18,
          knee: 32,
          weight: 0.3,
          front: -1,
          rElev: 108,
          rOut: -40,
          rElbow: 36,
          rLag: 8,
          oElev: 100,
          oOut: 30,
          oElbow: 30,
          pair: 1
        })
      },
      {
        id: "bh2-load",
        name: "Load",
        at: 0.5,
        cue: "Small drop under the hands. Knees stay bent.",
        checks: ["Racquet is not above the shoulders", "Front shoulder is still down", "Weight is on the back foot"],
        tip: "The two-hander does not need a huge loop. A compact drop is enough.",
        mistake: "Lifting the front shoulder so the path is downward.",
        pro: "sinner",
        levels: lv(
          "Think 'hands down, then through'.",
          "Keep the back elbow from flying up behind you.",
          "Use a deeper knee bend on a high ball, not a longer swing."
        ),
        // AUDIT: the drop was scraping the court. A compact two-hander only dips under the hands.
        pose: pose({
          hipYaw: -46,
          shYaw: -12,
          knee: 40,
          weight: 0.32,
          front: -1,
          bend: 16,
          rElev: 70,
          rOut: -48,
          rElbow: 60,
          rLag: 22,
          oElev: 68,
          oOut: 36,
          oElbow: 44,
          pair: 1
        })
      },
      {
        id: "bh2-contact",
        name: "Contact",
        at: 0.74,
        cue: "Both arms extend toward a ball that is in front.",
        checks: ["Contact is ahead of the front hip", "The top hand is driving", "The racquet face is stable"],
        tip: "If contact is beside the belly, the ball was late. Step sooner.",
        mistake: "Rolling the wrists over before the ball has left the strings.",
        pro: "seles",
        levels: lv(
          "Freeze at contact on a drop feed. The ball should be in front of the front foot.",
          "Drive through, then up, for a rally ball with depth.",
          "Take the ball earlier when you want to step inside the court."
        ),
        pose: pose({
          hipYaw: -6,
          shYaw: -4,
          knee: 24,
          weight: 0.72,
          front: -1,
          stepZ: 0.36,
          rElev: 74,
          rOut: -18,
          rElbow: 28,
          rLag: 2,
          oElev: 76,
          oOut: 24,
          oElbow: 26,
          ball: 2,
          pair: 1
        })
      },
      {
        id: "bh2-finish",
        name: "Finish",
        at: 1,
        cue: "Racquet finishes over the hitting shoulder. Chest is open.",
        checks: ["Both hands stayed on through contact", "You are balanced", "Eyes are up"],
        tip: "A full finish means you did not decelerate. Then recover.",
        mistake: "Stopping the racquet at the ball and pushing.",
        pro: "swiatek",
        levels: lv(
          "Hold the finish, then bring the racquet back to ready with both hands.",
          "The top hand can release only after the ball is gone.",
          "Finish higher for heavy spin, longer for a drive."
        ),
        pose: pose({
          hipYaw: 28,
          shYaw: 18,
          knee: 18,
          weight: 0.64,
          front: -1,
          stepZ: 0.24,
          rElev: 130,
          rOut: 20,
          rElbow: 70,
          rLag: 6,
          oElev: 124,
          oOut: -10,
          oElbow: 64,
          pair: 1
        })
      }
    ]
  },
  {
    id: "backhand1",
    name: "One-handed backhand",
    short: "1BH",
    seconds: 1.75,
    blurb: "A longer lever. The front shoulder stays down, the arm extends through the ball.",
    grip: "Eastern backhand",
    phases: [
      {
        id: "bh1-ready",
        name: "Ready",
        at: 0,
        cue: "Continental or eastern in the ready position. Change early.",
        checks: ["The grip change happens as you turn, not at the ball", "Racquet up", "Knees soft"],
        tip: "The one-hander is lost in the grip change if you wait for the bounce.",
        mistake: "Hitting a forehand grip on the backhand side.",
        pro: "wawrinka",
        levels: lv(
          "Practice the grip change with no ball until it is automatic.",
          "Support the throat with the off hand during the turn.",
          "The off hand is the unit-turn handle. Let it go only as you swing."
        ),
        pose: readyPose
      },
      {
        id: "bh1-turn",
        name: "Shoulder turn",
        at: 0.36,
        cue: "Off hand holds the throat. Shoulders turn fully.",
        checks: ["Front shoulder points down the ball", "Racquet is up and back", "Back knee loaded"],
        tip: "The off hand keeps the takeback from becoming an arm swing.",
        mistake: "Dropping the off hand early so the racquet flops.",
        pro: "graf",
        levels: lv(
          "Turn and set. Do not swing yet.",
          "Feel the back hip hold your weight.",
          "A high ball gets a higher takeback, not a bigger wrist."
        ),
        pose: pose({
          hipYaw: -58,
          shYaw: -16,
          knee: 34,
          weight: 0.26,
          front: -1,
          rElev: 86,
          rOut: -96,
          rElbow: 70,
          rLag: 18,
          oElev: 70,
          oOut: 40,
          oElbow: 30
        })
      },
      {
        id: "bh1-drop",
        name: "Drop",
        at: 0.52,
        cue: "Racquet drops under the ball line as the off hand releases.",
        checks: ["Front shoulder stays down", "The arm is not straight yet", "Knees remain bent"],
        tip: "The drop sets a rising path into the ball.",
        mistake: "Chopping down because the shoulder lifted.",
        pro: "wawrinka",
        levels: lv(
          "Let the racquet fall. Do not push it down.",
          "Release the off hand forward, not down.",
          "On a drive, the face stays stable through the drop."
        ),
        pose: pose({
          hipYaw: -40,
          shYaw: -8,
          knee: 38,
          weight: 0.4,
          front: -1,
          // AUDIT: the old drop dragged the head on the court. Keep it under the hand only.
          rElev: 74,
          rOut: -50,
          rElbow: 58,
          rLag: 24,
          oElev: 40,
          oOut: 10,
          oElbow: 20
        })
      },
      {
        id: "bh1-contact",
        name: "Contact",
        at: 0.74,
        cue: "Arm extends through a ball that is well in front.",
        checks: ["Contact is ahead of the front foot", "Wrist is firm, not floppy", "Chest is still slightly sideways"],
        tip: "Reach the ball. Do not let the ball reach your hip.",
        mistake: "Contact beside the body with a bent, collapsing elbow.",
        pro: "wawrinka",
        levels: lv(
          "Shadow-swing and stop when the arm is long. That is contact.",
          "Aim crosscourt until the contact point is reliable.",
          "Step in and take it earlier to attack a short ball."
        ),
        pose: pose({
          hipYaw: -14,
          shYaw: -6,
          knee: 22,
          weight: 0.7,
          front: -1,
          stepZ: 0.42,
          rElev: 80,
          rOut: -8,
          rElbow: 14,
          rLag: 0,
          oElev: 30,
          oOut: -20,
          oElbow: 24,
          ball: 2
        })
      },
      {
        id: "bh1-finish",
        name: "Long finish",
        at: 1,
        cue: "The racquet finishes high and long, out toward the target.",
        checks: ["The arm stayed extended", "Balance is over the front foot", "You can recover"],
        tip: "A one-hander that wraps too early was late at contact.",
        mistake: "Whipping the racquet across the chest and slicing the ball by accident.",
        pro: "federer",
        levels: lv(
          "Finish above the opposite shoulder only after the arm has gone long.",
          "Hold the finish and check that you did not fall off the back foot.",
          "The slice finish is lower. Do not use this drive finish for a chip."
        ),
        pose: pose({
          hipYaw: 18,
          shYaw: 10,
          knee: 16,
          weight: 0.74,
          front: -1,
          stepZ: 0.3,
          rElev: 120,
          rOut: 24,
          rElbow: 20,
          rLag: -4,
          oElev: 20,
          oOut: 10,
          oElbow: 30
        })
      }
    ]
  },
  {
    id: "serve",
    name: "Serve",
    short: "Serve",
    seconds: 2.15,
    blurb: "A throwing motion. Stance, toss, trophy, racquet drop, extension up the ball, land inside the court.",
    grip: "Continental",
    phases: [
      {
        id: "sv-stance",
        name: "Stance",
        at: 0,
        cue: "Side-on, continental grip, front foot aimed toward the post.",
        checks: ["Feet about shoulder width", "Weight mostly on the back foot", "Ball rests in the tossing hand, not the racquet"],
        tip: "The stance aims the serve. Point the front toe where you want the ball to go.",
        mistake: "Facing the net and arming the ball with a forehand grip.",
        pro: "serena",
        levels: lv(
          "Set the feet the same way every time before you bounce the ball.",
          "The back foot stays behind the front foot, not square.",
          "Use one ritual: bounce, breathe, start. Do not invent a new one."
        ),
        pose: pose({
          hipYaw: 68,
          shYaw: 6,
          knee: 16,
          weight: 0.32,
          stance: 0.28,
          stepZ: 0.16,
          rElev: 64,
          rOut: 36,
          rElbow: 16,
          rLag: 0,
          oElev: 46,
          oOut: 18,
          oElbow: 18,
          ball: 1,
          ballX: -0.22,
          ballY: 1.05,
          ballZ: 0.28
        })
      },
      {
        id: "sv-toss",
        name: "Toss",
        at: 0.2,
        cue: "The tossing arm lifts. The ball leaves the fingertips.",
        checks: ["The arm is straight", "The ball goes up, not forward into the court or back into the fence", "The racquet has started up, not swung yet"],
        tip: "Place the toss. Do not throw it and hope.",
        mistake: "A bent tossing elbow that shoves the ball too far in front or too far behind.",
        pro: "venus",
        levels: lv(
          "Toss to the hitting shoulder, a little in front. Catch it and check.",
          "The release is when the hand is about eye height.",
          "A kick toss is slightly over the head. A flat toss is a touch further in front."
        ),
        pose: pose({
          hipYaw: 70,
          knee: 28,
          weight: 0.34,
          stance: 0.28,
          stepZ: 0.16,
          // AUDIT: cue says the racquet has started up. The old arm was still pointing at the court.
          rElev: 108,
          rOut: 48,
          rElbow: 30,
          rLag: 8,
          oElev: 130,
          oOut: 12,
          oElbow: 8,
          ball: 1,
          ballX: -0.05,
          ballY: 1.9,
          ballZ: 0.42
        })
      },
      {
        id: "sv-trophy",
        name: "Trophy",
        at: 0.4,
        cue: "Knees bend. Racquet up. Tossing arm still high.",
        checks: [
          "Both arms form a trophy shape",
          "The back is slightly arched, not collapsed",
          "The ball is still rising or at the top"
        ],
        tip: "The trophy is a pause you can see, not a stop that kills the throw.",
        mistake: "Starting the swing from down by the leg with no racquet set.",
        pro: "sampras",
        levels: lv(
          "Shadow the trophy and hold it. Someone should recognize the shape.",
          "Bend the knees while the tossing arm is still up.",
          "The hitting elbow is about shoulder height, not glued to the ear yet."
        ),
        pose: pose({
          hipYaw: 74,
          shYaw: 8,
          knee: 48,
          weight: 0.3,
          stance: 0.3,
          stepZ: 0.12,
          bend: 8,
          tilt: 8,
          rElev: 125,
          rOut: 95,
          rElbow: 28,
          rLag: 8,
          oElev: 158,
          oOut: 8,
          oElbow: 6,
          ball: 1,
          ballX: 0.08,
          ballY: 2.45,
          ballZ: 0.48
        })
      },
      {
        id: "sv-drop",
        name: "Racquet drop",
        at: 0.56,
        cue: "The racquet falls down the back as the legs start to drive.",
        checks: ["Racquet head drops behind you", "Tossing arm begins to pull in", "You are not falling backward"],
        tip: "The drop is what you throw. Skip it and the serve becomes a push.",
        mistake: "Muscling the racquet from the trophy straight at the ball.",
        pro: "serena",
        levels: lv(
          "Let gravity take the racquet head. Do not shove it down.",
          "The leg drive and the drop happen together.",
          "A deeper drop stores more. It still has to arrive on time."
        ),
        pose: pose({
          hipYaw: 60,
          knee: 46,
          weight: 0.42,
          stance: 0.28,
          stepZ: 0.18,
          tilt: 10,
          // AUDIT: tip was on the court beside the hip. A drop hangs down the back, around hip height.
          rElev: 110,
          rOut: 110,
          rElbow: 100,
          rLag: 70,
          oElev: 140,
          oOut: 6,
          oElbow: 10,
          ball: 1,
          ballX: 0.1,
          ballY: 2.55,
          ballZ: 0.5
        })
      },
      {
        id: "sv-drive",
        name: "Leg drive",
        at: 0.68,
        cue: "Push the ground away. The racquet comes up the back.",
        checks: ["Knees are extending", "The chest is starting to face the net", "The ball is in front of the hitting shoulder"],
        tip: "Throw the racquet at the ball the way you would throw a ball over the fence.",
        mistake: "Staying in the knees and arming it.",
        pro: "venus",
        levels: lv(
          "Feel the back foot push, then the front foot.",
          "The tossing arm tucks in so the chest can rotate.",
          "You should be moving up and slightly into the court."
        ),
        pose: pose({
          hipYaw: 28,
          shYaw: -4,
          knee: 18,
          weight: 0.7,
          stance: 0.26,
          stepZ: 0.28,
          rElev: 120,
          rOut: 30,
          rElbow: 36,
          rLag: 18,
          oElev: 90,
          oOut: 10,
          oElbow: 30,
          ball: 1,
          ballX: 0.12,
          ballY: 2.58,
          ballZ: 0.52
        })
      },
      {
        id: "sv-contact",
        name: "Contact",
        at: 0.78,
        cue: "Arm is long. Strings meet the ball up and slightly in front.",
        checks: ["The hitting shoulder is up", "The body is tall", "You are not falling back"],
        tip: "Reach up. Contact that is too low is a toss problem, not a swing problem.",
        mistake: "Hitting the ball behind the head and falling into the fence.",
        pro: "osaka",
        levels: lv(
          "Contact should feel above you, not in front of your face.",
          "Pronate the forearm so the strings face the target at the hit.",
          "Flat, slice, and kick use the same extension. The toss and the brush change."
        ),
        pose: pose({
          hipYaw: 8,
          shYaw: -8,
          knee: 8,
          weight: 0.82,
          stance: 0.24,
          stepZ: 0.36,
          bend: 2,
          rElev: 168,
          rOut: 8,
          rElbow: 8,
          rLag: 0,
          oElev: 48,
          oOut: 20,
          oElbow: 40,
          ball: 2
        })
      },
      {
        id: "sv-land",
        name: "Land",
        at: 1,
        cue: "Land on the front foot inside the court. Racquet finishes across the body.",
        checks: ["You landed forward, not back", "The back foot can swing through", "Eyes stayed up through contact"],
        tip: "The landing tells the truth about the toss. Forward means the toss was in front.",
        mistake: "Kicking the back foot up because you leaned away from the court.",
        pro: "sampras",
        levels: lv(
          "Serve three balls and check that the landing foot is inside the baseline.",
          "The racquet finishes on the opposite side of the body, not stuck overhead.",
          "Step in and split for the next ball. The serve is not the end of the motion."
        ),
        pose: pose({
          hipYaw: -18,
          shYaw: -10,
          knee: 28,
          weight: 0.88,
          stance: 0.22,
          stepZ: 0.55,
          rElev: 96,
          rOut: -48,
          rElbow: 30,
          rLag: 4,
          oElev: 24,
          oOut: 16,
          oElbow: 36
        })
      }
    ]
  },
  {
    id: "volley",
    name: "Volley",
    short: "Volley",
    seconds: 1.15,
    blurb: "A short punch. Split, turn the shoulder, meet the ball in front, stop the racquet head.",
    grip: "Continental",
    phases: [
      {
        id: "vo-ready",
        name: "Net ready",
        at: 0,
        cue: "Racquet up in front of the chest. Continental grip. Knees bent.",
        checks: ["The racquet head is above the wrist", "You are on the balls of the feet", "The grip is not a forehand grip"],
        tip: "At the net the racquet starts where the volley ends: in front.",
        mistake: "Holding the racquet down by the hip.",
        pro: "navratilova",
        levels: lv(
          "Stand just inside the service line to learn. Move closer once the punch is short.",
          "Squeeze the grip lightly until the ball is close.",
          "The ready racquet already points at the contact window."
        ),
        pose: pose({
          knee: 28,
          stance: 0.48,
          rElev: 78,
          rOut: 22,
          rElbow: 18,
          rLag: 0,
          oElev: 52,
          oOut: 28,
          oElbow: 40
        })
      },
      {
        id: "vo-split",
        name: "Split",
        at: 0.22,
        cue: "Split as the opponent swings. Land ready to step.",
        checks: ["Feet replace themselves", "Racquet did not drop", "You are not already leaning"],
        tip: "The volley is won by the step after the split, not by a swing.",
        mistake: "Taking a groundstroke backswing at the net.",
        pro: "king",
        levels: lv(
          "Hop when you see their takeback.",
          "Keep the racquet on the hitting side of the body as you land.",
          "A late split means a jammed punch. Move the feet."
        ),
        // AUDIT: cue says the racquet does not drop. The old elev put the head near the shin.
        pose: pose({ knee: 38, stance: 0.58, rElev: 86, rOut: 24, rElbow: 20, rLag: 0, oElev: 70, oOut: 24, oElbow: 30 })
      },
      {
        id: "vo-turn",
        name: "Shoulder turn",
        at: 0.48,
        cue: "Turn the shoulders. The racquet stays short.",
        checks: ["Almost no backswing", "The off hand helps the turn", "Front foot is stepping"],
        tip: "If you can see a backswing, it is too long.",
        mistake: "Swinging across the body.",
        pro: "mcenroe",
        levels: lv(
          "Turn, step, punch. Three words, in that order.",
          "The strings face the target before the ball arrives.",
          "On a low ball, bend the knees. Do not drop the racquet head."
        ),
        pose: pose({
          hipYaw: 28,
          shYaw: 10,
          knee: 32,
          weight: 0.4,
          stepZ: 0.12,
          // AUDIT: keep the punch short and the head up. The old out-angle buried it.
          rElev: 88,
          rOut: 40,
          rElbow: 28,
          rLag: 4,
          oElev: 40,
          oOut: 16,
          oElbow: 30
        })
      },
      {
        id: "vo-contact",
        name: "Punch",
        at: 0.72,
        cue: "Step and stop the racquet in front of the front shoulder.",
        checks: ["Contact is in front", "The wrist is firm", "The racquet face is slightly open, not rolling over"],
        tip: "A volley is a block that moves forward a few inches. That is the whole swing.",
        mistake: "Breaking the wrist so the racquet head passes the hand.",
        pro: "navratilova",
        levels: lv(
          "Catch the ball on the strings in a drill before you try to hit it.",
          "Aim at the feet or deep middle until the punch is stable.",
          "Angle only after the contact point is in front."
        ),
        pose: pose({
          hipYaw: 8,
          knee: 26,
          weight: 0.75,
          stepZ: 0.38,
          rElev: 72,
          rOut: 22,
          rElbow: 36,
          rLag: 0,
          oElev: 30,
          oOut: 24,
          oElbow: 28,
          ball: 2
        })
      },
      {
        id: "vo-recover",
        name: "Recover",
        at: 1,
        cue: "Racquet back in front. Split for the next ball.",
        checks: ["You did not swing through to the hip", "Feet are alive", "You can cover both sides"],
        tip: "The first volley sets up the second. Recover the racquet immediately.",
        mistake: "Admiring a volley with the racquet by your pocket.",
        pro: "king",
        levels: lv(
          "After each volley, touch the racquet back to the ready spot.",
          "Step back to a balanced base between balls.",
          "If you are passed, the split was late \u2014 not the punch."
        ),
        // AUDIT: recover was a racquet by the pocket. The cue sends it back in front.
        pose: pose({ knee: 26, weight: 0.55, stance: 0.5, rElev: 84, rOut: 26, rElbow: 22, rLag: 0, oElev: 60, oOut: 24, oElbow: 28 })
      }
    ]
  },
  {
    id: "slice",
    name: "Slice",
    short: "Slice",
    seconds: 1.55,
    blurb: "High takeback, high-to-low path, finish below the ball. A change of height, not a defensive slap.",
    grip: "Continental",
    phases: [
      {
        id: "sl-ready",
        name: "Ready",
        at: 0,
        cue: "Continental grip set before the bounce.",
        checks: ["Same ready shape as the rally", "Grip already continental if you know it is slice", "Knees bent"],
        tip: "Slice and drive can share the start. The path changes late.",
        mistake: "Chopping with a forehand grip.",
        pro: "barty",
        levels: lv(
          "Learn the slice from a shoulder-high feed so the path has room.",
          "Keep the grip continental for slice, volley, and serve.",
          "Hide the choice until the racquet starts down."
        ),
        pose: readyPose
      },
      {
        id: "sl-takeback",
        name: "High takeback",
        at: 0.38,
        cue: "Racquet goes up above the ball, shoulders turned.",
        checks: ["The racquet head is higher than the incoming ball", "The face is slightly open", "Weight is on the back foot"],
        tip: "Height first. The carve comes after.",
        mistake: "Starting low and swatting down at the ball.",
        pro: "graf",
        levels: lv(
          "Set the racquet next to your ear before you swing.",
          "The off hand can hold the throat to keep the face stable.",
          "A higher takeback gives you more of the ball to brush."
        ),
        pose: pose({
          hipYaw: -36,
          shYaw: -12,
          knee: 28,
          weight: 0.34,
          front: -1,
          rElev: 118,
          rOut: -64,
          rElbow: 48,
          rLag: 8,
          oElev: 64,
          oOut: 30,
          oElbow: 28
        })
      },
      {
        id: "sl-contact",
        name: "Carve",
        at: 0.7,
        cue: "The racquet travels high to low, through the back of the ball.",
        checks: ["Contact is in front", "The face stays slightly open", "The path is downward and forward, not only down"],
        tip: "Forward saves the slice from floating. Down gives it bite.",
        mistake: "Chopping only down so the ball pops up and sits.",
        pro: "murray",
        levels: lv(
          "Aim the slice to land past the service line, not at their shoes, until it has pace.",
          "Feel the strings brush under and through.",
          "Use it to the backhand, then step in on the next ball."
        ),
        pose: pose({
          hipYaw: -8,
          knee: 30,
          weight: 0.66,
          front: -1,
          stepZ: 0.32,
          bend: 20,
          rElev: 62,
          rOut: -12,
          rElbow: 22,
          rLag: 6,
          oElev: 28,
          oOut: 10,
          oElbow: 24,
          ball: 2
        })
      },
      {
        id: "sl-finish",
        name: "Low finish",
        at: 1,
        cue: "Finish below the contact point, racquet still moving forward.",
        checks: ["The racquet head finished low", "You did not roll the face over", "Balance held"],
        tip: "A low finish is the slice's signature. Then get ready \u2014 the reply may be short.",
        mistake: "Following through like a topspin drive and erasing the slice.",
        pro: "barty",
        levels: lv(
          "Hold the low finish so you can see the path.",
          "Recover forward if the slice is an approach.",
          "A skidding slice plus an approach is a pattern, not two separate ideas."
        ),
        pose: pose({
          hipYaw: 6,
          knee: 26,
          weight: 0.7,
          front: -1,
          stepZ: 0.28,
          bend: 22,
          rElev: 36,
          rOut: 8,
          rElbow: 18,
          rLag: 4,
          oElev: 20,
          oOut: 16,
          oElbow: 30
        })
      }
    ]
  },
  {
    id: "overhead",
    name: "Overhead",
    short: "Smash",
    seconds: 1.7,
    blurb: "A serve without a toss. Point at the ball with the off hand, set the racquet, extend up.",
    grip: "Continental",
    phases: [
      {
        id: "oh-ready",
        name: "Read the lob",
        at: 0,
        cue: "Turn sideways as soon as the lob goes up. Off hand points at the ball.",
        checks: ["You are side-on", "The off hand tracks the ball", "Feet start to move back early"],
        tip: "The overhead is lost with the feet, not the arm. Move while the lob is going up.",
        mistake: "Backpedaling face-on and swinging late.",
        pro: "sampras",
        levels: lv(
          "Call 'mine' and turn. Point with the off hand.",
          "Take small adjustment steps. Do not run backward in a panic.",
          "If it is too deep, let it bounce. A bounce overhead is still an overhead."
        ),
        pose: pose({
          hipYaw: 60,
          knee: 20,
          weight: 0.4,
          stance: 0.36,
          // AUDIT: the hitting arm was dead by the shin while the cue is already turning under the lob.
          rElev: 72,
          rOut: 40,
          rElbow: 36,
          rLag: 6,
          oElev: 100,
          oOut: 10,
          oElbow: 12,
          ball: 1,
          ballX: 0.05,
          ballY: 2.3,
          ballZ: 0.2
        })
      },
      {
        id: "oh-set",
        name: "Set",
        at: 0.4,
        cue: "Racquet set behind the head, like the serve's trophy, while you point.",
        checks: ["The racquet is up", "The ball is in front of you, not behind", "Knees are loaded"],
        tip: "Pointing keeps the chest from flying open too soon.",
        mistake: "Swinging while still running.",
        pro: "king",
        levels: lv(
          "Stop the feet, then swing.",
          "If the ball is drifting behind you, take one more step back before you set.",
          "The set looks like a serve trophy without the toss."
        ),
        pose: pose({
          hipYaw: 66,
          knee: 36,
          weight: 0.36,
          stance: 0.32,
          rElev: 100,
          rOut: 108,
          rElbow: 88,
          rLag: 30,
          oElev: 150,
          oOut: 6,
          oElbow: 8,
          ball: 1,
          ballX: 0.1,
          ballY: 2.5,
          ballZ: 0.35
        })
      },
      {
        id: "oh-contact",
        name: "Contact",
        at: 0.72,
        cue: "Extend up and slightly in front. Same idea as the serve.",
        checks: ["Arm is long", "Contact is in front of the body", "You are balanced"],
        tip: "Hit the overhead like a serve you did not have to toss.",
        mistake: "Letting the ball drop to head height and swinging flat across.",
        pro: "venus",
        levels: lv(
          "Aim deep middle until you can hit three in a row.",
          "Pronate so the ball goes down into the court, not into the back fence on a line.",
          "A sharp angle is a second skill. Depth is the first."
        ),
        pose: pose({
          hipYaw: 10,
          knee: 12,
          weight: 0.78,
          stepZ: 0.3,
          rElev: 164,
          rOut: 10,
          rElbow: 10,
          rLag: 0,
          oElev: 40,
          oOut: 16,
          oElbow: 36,
          ball: 2
        })
      },
      {
        id: "oh-land",
        name: "Land and close",
        at: 1,
        cue: "Land forward and take the net. The overhead should move you in.",
        checks: ["Weight finished forward", "Racquet came across the body", "You can play the next volley"],
        tip: "If you land moving backward, the ball was behind you.",
        mistake: "Hitting and standing still while the reply comes at your feet.",
        pro: "navratilova",
        levels: lv(
          "After the overhead, take one step toward the net.",
          "Racquet back to volley ready.",
          "If you smashed from behind the baseline, recover to a volley position only if the ball was deep."
        ),
        pose: pose({
          hipYaw: -16,
          knee: 24,
          weight: 0.84,
          stepZ: 0.48,
          rElev: 100,
          rOut: -40,
          rElbow: 28,
          oElev: 22,
          oOut: 14,
          oElbow: 34
        })
      }
    ]
  },
  {
    id: "return",
    name: "Return",
    short: "Return",
    seconds: 1.35,
    blurb: "A compact groundstroke. Shorter backswing, earlier contact, big target.",
    grip: "Ready grip, then the wing you need",
    phases: [
      {
        id: "rt-ready",
        name: "Return ready",
        at: 0,
        cue: "Split-step loaded. Racquet up. A step inside the baseline if the serve is not huge.",
        checks: ["You are lower than rally ready", "Weight is forward", "You have picked a side to protect"],
        tip: "The return starts before the toss. Read the server's stance.",
        mistake: "Standing tall on the baseline and hoping.",
        pro: "agassi",
        levels: lv(
          "Stand where you can reach both serves. Move in only on a soft second.",
          "Watch the toss, not the server's face.",
          "Pick a target \u2014 crosscourt deep \u2014 before they toss."
        ),
        pose: pose({
          knee: 32,
          bend: 18,
          weight: 0.55,
          stance: 0.56,
          stepZ: 0.08,
          // AUDIT: "lower than rally ready" is the knees, not a racquet on the ground. Cue says racquet up.
          rElev: 96,
          rOut: 30,
          rElbow: 22,
          rLag: 0,
          oElev: 80,
          oOut: 24,
          oElbow: 24
        })
      },
      {
        id: "rt-split",
        name: "Split on the toss",
        at: 0.18,
        cue: "Land the split as they start the swing upward.",
        checks: ["The hop is small", "The racquet is already turning", "You are not backing up yet"],
        tip: "A return split that is on time makes a short swing possible.",
        mistake: "Waiting to see the ball come off the strings, then lunging.",
        pro: "djokovic",
        levels: lv(
          "Hop when the toss reaches the top.",
          "The first step is forward or sideways, rarely straight back.",
          "Against a big serve, split and block. Do not swing."
        ),
        // AUDIT: the split was dropping the head to the court. The hop keeps the racquet up.
        pose: pose({ knee: 40, stance: 0.64, weight: 0.5, rElev: 92, rOut: 32, rElbow: 24, rLag: 2, oElev: 78, oOut: 26, oElbow: 26 })
      },
      {
        id: "rt-turn",
        name: "Short turn",
        at: 0.42,
        cue: "A compact unit turn. The racquet does not go all the way back.",
        checks: ["The takeback is shorter than a rally forehand", "Shoulders have turned", "Hands are in front of the chest"],
        tip: "There is no time for a full loop. Early and short beats late and long.",
        mistake: "Taking a full rally backswing and contacting late.",
        pro: "agassi",
        levels: lv(
          "Think 'block' on the first serve and 'swing' on the second.",
          "Keep the off hand involved so the turn is real.",
          "The backswing length matches the speed of the serve."
        ),
        pose: pose({
          hipYaw: 32,
          shYaw: 12,
          knee: 30,
          weight: 0.4,
          rElev: 64,
          rOut: 78,
          rElbow: 70,
          rLag: 16,
          oElev: 48,
          oOut: 16,
          oElbow: 30
        })
      },
      {
        id: "rt-contact",
        name: "Early contact",
        at: 0.7,
        cue: "Meet the ball out in front. Send it deep crosscourt.",
        checks: ["Contact is in front", "The swing is compact", "The target is big"],
        tip: "A return that lands deep gives you the point back. A winner is optional.",
        mistake: "Aiming for a line with a late, full swing.",
        pro: "osaka",
        levels: lv(
          "Aim at the middle of the crosscourt half.",
          "Step forward when the second serve sits up.",
          "Block pace back deep. Add shape only when you have time."
        ),
        pose: pose({
          hipYaw: -4,
          knee: 24,
          weight: 0.72,
          stepZ: 0.3,
          rElev: 74,
          rOut: 24,
          rElbow: 26,
          rLag: 2,
          oElev: 30,
          oOut: 22,
          oElbow: 34,
          ball: 2
        })
      },
      {
        id: "rt-recover",
        name: "Recover",
        at: 1,
        cue: "Racquet through a short finish, then back to ready inside the point.",
        checks: ["You did not fall away", "Feet are moving to a rally position", "Eyes are up"],
        tip: "The return is the first shot of the rally, not a separate sport.",
        mistake: "Standing and watching a good return.",
        pro: "gauff",
        levels: lv(
          "After contact, take one step to the middle of your possible replies.",
          "Racquet up before they hit the next ball.",
          "If you returned deep, the next ball is often attackable. Be ready to step in."
        ),
        pose: pose({
          hipYaw: -16,
          knee: 22,
          weight: 0.6,
          stepZ: 0.16,
          rElev: 96,
          rOut: -10,
          rElbow: 40,
          oElev: 24,
          oOut: 18,
          oElbow: 36
        })
      }
    ]
  }
];
var STROKE_MAP = Object.fromEntries(
  STROKES.map((s) => [s.id, s])
);
function strokeById(id) {
  if (id && Object.prototype.hasOwnProperty.call(STROKE_MAP, id)) return STROKE_MAP[id];
  return STROKES[0];
}
var GRIPS = [
  {
    id: "continental",
    name: "Continental",
    bevel: "Bevel 2",
    use: "Serve, volley, slice, overhead, return block",
    feel: "Like a hammer. The base knuckle sits on the top bevel. One grip covers the net and the serve."
  },
  {
    id: "eastern-fh",
    name: "Eastern forehand",
    bevel: "Bevel 3",
    use: "Beginner rally forehand, flatter drives",
    feel: "Shake hands with the handle. The palm sits behind it. Easy to meet a waist-high ball."
  },
  {
    id: "semi",
    name: "Semi-western",
    bevel: "Bevel 4",
    use: "Modern topspin forehand",
    feel: "The knuckle turns under the handle. The face is more closed, so the path must travel up."
  },
  {
    id: "western",
    name: "Western",
    bevel: "Bevel 5",
    use: "High balls and heavy topspin",
    feel: "The palm is mostly under the handle. Low balls become awkward. Learn this only after the semi-western is stable."
  },
  {
    id: "eastern-bh",
    name: "Eastern backhand",
    bevel: "Bevel 1",
    use: "One-handed backhand drive",
    feel: "The knuckle sits on top when the racquet edge faces the net. It lets the arm extend through contact."
  },
  {
    id: "twohand",
    name: "Two-handed",
    bevel: "Bottom continental, top semi-western",
    use: "Two-handed backhand",
    feel: "The bottom hand steers. The top hand is a forehand on the other side of the handle."
  }
];
var SPECS = {
  forehand: {
    stance: "Neutral: front foot steps toward the net. Feet a bit wider than shoulders.",
    grip: "Eastern to start. Semi-western once the contact point is in front.",
    contact: "Waist to chest, ahead of the front hip.",
    path: "Low to high. The racquet head finishes over the opposite shoulder.",
    weight: "Outside foot loads, then most of the weight arrives on the front foot.",
    thought: "Turn early. Hit the ball in front. Then recover."
  },
  backhand2: {
    stance: "Front foot (the right foot for a right-hander) steps toward the ball.",
    grip: "Both hands set before the bounce.",
    contact: "In front of the front hip, around waist height.",
    path: "Compact drop, then through and slightly up.",
    weight: "Back foot loads, front foot receives the hit.",
    thought: "Shoulders turn. Hands stay together. Finish over the shoulder."
  },
  backhand1: {
    stance: "Side-on. Front foot steps more across than on the two-hander.",
    grip: "Eastern backhand, changed during the turn.",
    contact: "Well out in front, arm extended.",
    path: "Drop under the ball, then a long rising finish.",
    weight: "Held on the back hip until the arm starts through.",
    thought: "Front shoulder stays down through the hit."
  },
  serve: {
    stance: "Side-on, front toe toward the net post, feet close.",
    grip: "Continental. A forehand grip on the serve is a dead end.",
    contact: "As high as you can reach, slightly in front of the hitting shoulder.",
    path: "Drop behind the back, then up the ball. Pronate through contact.",
    weight: "Back foot to front foot, landing inside the court.",
    thought: "Toss in front. Throw the racquet. Land forward."
  },
  volley: {
    stance: "Short step with the front foot. No wide swinging base.",
    grip: "Continental.",
    contact: "In front of the front shoulder. Keep the racquet head above the wrist on low balls by bending the knees.",
    path: "Almost none. A few inches forward.",
    weight: "Into the front foot as you punch.",
    thought: "Turn, step, stop the racquet."
  },
  slice: {
    stance: "Side-on, similar to the one-handed backhand.",
    grip: "Continental.",
    contact: "In front, from shoulder height down through the ball.",
    path: "High to low and forward.",
    weight: "Moving onto the front foot so the ball does not float.",
    thought: "High takeback. Carve through. Finish low."
  },
  overhead: {
    stance: "Side-on, like the serve, adjusted under the lob.",
    grip: "Continental.",
    contact: "Up and in front. Let a deep lob bounce if you cannot set.",
    path: "Serve motion without a toss.",
    weight: "Finish moving forward.",
    thought: "Point, set, reach up, land in."
  },
  return: {
    stance: "Lower and slightly inside the baseline on a second serve.",
    grip: "Ready early. Block with continental if the first serve is big.",
    contact: "Earlier than a rally ball, still in front.",
    path: "Shorter than the rally swing. Through the ball, not around it.",
    weight: "Forward. Do not fade away.",
    thought: "Split on the toss. Short swing. Deep crosscourt."
  }
};
var DRILLS = [
  {
    id: "shadow",
    name: "Shadow positions",
    level: "beginner",
    mins: 8,
    reps: "5 slow swings each wing",
    goal: "Own the positions with no ball.",
    steps: [
      "Stand on the baseline in ready position.",
      "Pause at turn, drop, contact, and finish.",
      "Check the contact pause: hands in front of the front hip."
    ],
    cue: "If the pause looks wrong, the rally will look wrong.",
    stroke: "forehand",
    at: 0.76
  },
  {
    id: "split-call",
    name: "Split-step call",
    level: "beginner",
    mins: 6,
    reps: "20 hops",
    goal: "Land as the other racquet strikes.",
    steps: [
      "Partner or wall feed, easy pace.",
      "Say 'hop' as their racquet starts forward.",
      "Land, then move. Do not move during the hop."
    ],
    cue: "The hop is the clock.",
    stroke: "forehand",
    at: 0.12
  },
  {
    id: "drop-fh",
    name: "Drop-feed forehand",
    level: "beginner",
    mins: 12,
    reps: "3 sets of 10",
    goal: "Contact out front with a full finish.",
    steps: [
      "Drop the ball in front of the front hip.",
      "Turn before you drop it.",
      "Count only the balls that land past the service line."
    ],
    cue: "Drop it where you want to hit it, not at your feet.",
    stroke: "forehand",
    at: 0.76
  },
  {
    id: "mini",
    name: "Mini-tennis rally",
    level: "beginner",
    mins: 10,
    reps: "First to 10 balls in a row",
    goal: "A rally that starts with the feet, inside the service boxes.",
    steps: [
      "Both players inside the service line.",
      "Lift the ball, do not slap it.",
      "Recover to the middle of the box every time."
    ],
    cue: "Ten in a row is the win. Pace is not.",
    stroke: "forehand",
    at: 0
  },
  {
    id: "bh-freeze",
    name: "Backhand freeze",
    level: "beginner",
    mins: 10,
    reps: "15 freezes",
    goal: "See the two-hander contact in front.",
    steps: [
      "Feed from the hand to the backhand side.",
      "Stop at contact and look at the ball versus the front hip.",
      "Only finish the swing if the ball was in front."
    ],
    cue: "Beside the belly is late.",
    stroke: "backhand2",
    at: 0.74
  },
  {
    id: "toss-catch",
    name: "Toss and catch",
    level: "beginner",
    mins: 8,
    reps: "15 catches in the target",
    goal: "A toss you could hit without chasing it.",
    steps: [
      "Stand in the serve stance. No racquet swing.",
      "Toss and catch the ball in the tossing hand, arm extended.",
      "The catch should be in front of the hitting shoulder."
    ],
    cue: "If you step to catch it, the toss moved.",
    stroke: "serve",
    at: 0.4
  },
  {
    id: "cross-ten",
    name: "Crosscourt tens",
    level: "intermediate",
    mins: 15,
    reps: "10-ball rallies, both diagonals",
    goal: "Depth on the diagonal before any winner attempt.",
    steps: [
      "Rally only crosscourt.",
      "The ball must land past the service line.",
      "Switch diagonals when you hit ten."
    ],
    cue: "The diagonal is the longest, safest target.",
    stroke: "forehand",
    at: 0.76
  },
  {
    id: "serve-targets",
    name: "Three serve targets",
    level: "intermediate",
    mins: 12,
    reps: "6 balls each target",
    goal: "Location before speed.",
    steps: [
      "Targets: body, backhand, wide \u2014 on the deuce side, then the ad side.",
      "Second-serve motion only.",
      "Score a point only if it lands in the box and near the target."
    ],
    cue: "Same toss, same trophy. Change the aim, not the whole motion.",
    stroke: "serve",
    at: 0.78
  },
  {
    id: "volley-catch",
    name: "Volley catch",
    level: "intermediate",
    mins: 8,
    reps: "20 catches",
    goal: "A still racquet head in front.",
    steps: [
      "Partner tosses to the forehand volley, then the backhand.",
      "Catch the ball on the strings without a swing.",
      "Then punch the same ball back to their feet."
    ],
    cue: "If you swing, you are late.",
    stroke: "volley",
    at: 0.72
  },
  {
    id: "slice-lane",
    name: "Slice lane",
    level: "intermediate",
    mins: 10,
    reps: "2 sets of 12",
    goal: "A slice that lands deep and stays low.",
    steps: [
      "Feed shoulder-high to the backhand.",
      "High takeback, finish low.",
      "The ball should pass the service line and bounce below the opponent's knees."
    ],
    cue: "Forward and down, not only down.",
    stroke: "slice",
    at: 0.7
  },
  {
    id: "inside-out",
    name: "Inside-out pattern",
    level: "advanced",
    mins: 15,
    reps: "8 patterns",
    goal: "Run the forehand to the backhand corner, then cover.",
    steps: [
      "Start in the ad-court corner.",
      "Hit a heavy or driving forehand to their backhand corner.",
      "Recover to the middle before they contact the ball."
    ],
    cue: "The pattern is the recovery, not only the winner.",
    stroke: "forehand",
    at: 0.88
  },
  {
    id: "serve-plus",
    name: "Serve plus one",
    level: "advanced",
    mins: 15,
    reps: "10 points",
    goal: "The serve starts a pattern.",
    steps: [
      "Serve to the backhand.",
      "The next ball attacks the short reply or goes deep again.",
      "Do not change the plan if the first serve misses. Second serve, same pattern, softer."
    ],
    cue: "Know the plus-one before you toss.",
    stroke: "serve",
    at: 1
  },
  {
    id: "approach",
    name: "Slice approach",
    level: "advanced",
    mins: 12,
    reps: "8 approaches",
    goal: "Use the slice to come in.",
    steps: [
      "Feed a short ball to the backhand.",
      "Slice deep and land inside the baseline as you finish.",
      "Split for the volley."
    ],
    cue: "The feet start forward while the racquet is still up.",
    stroke: "slice",
    at: 1
  },
  {
    id: "overhead-close",
    name: "Overhead and close",
    level: "advanced",
    mins: 10,
    reps: "10 smashes",
    goal: "Move under the lob early and finish at the net.",
    steps: [
      "Partner lobs.",
      "Point with the off hand while you move.",
      "Hit and take one step forward into volley ready."
    ],
    cue: "Set the feet before you swing.",
    stroke: "overhead",
    at: 0.72
  }
];
var FAULTS = [
  {
    id: "late",
    name: "Late preparation",
    see: "The racquet is still going back when the ball bounces.",
    causes: ["Eyes drop to the bounce instead of the incoming ball", "No unit turn", "Split step after contact"],
    fixes: ["Turn as the ball crosses the net", "Split as they strike", "Use a shorter backswing until the timing returns"],
    drills: ["split-call", "shadow"],
    stroke: "forehand",
    at: 0.32
  },
  {
    id: "arm-only",
    name: "Arm-only swing",
    see: "The chest still faces the net while the arm waves.",
    causes: ["No shoulder turn", "Trying to guide the ball", "Grip too tight"],
    fixes: ["Pause in the unit turn and have someone see your chest", "Let the off hand keep the shoulders back", "Soften the grip until the forward swing"],
    drills: ["shadow", "drop-fh"],
    stroke: "forehand",
    at: 0.32
  },
  {
    id: "late-contact",
    name: "Contact beside the hip",
    see: "The ball is next to the body, or behind it, at the hit.",
    causes: ["Late turn", "No step", "Waiting to see the bounce too long"],
    fixes: ["Meet the ball ahead of the front hip", "Step first", "On the return, shorten the swing instead of backing up"],
    drills: ["drop-fh", "bh-freeze"],
    stroke: "forehand",
    at: 0.76
  },
  {
    id: "no-split",
    name: "Flat feet",
    see: "You are standing still when the opponent hits.",
    causes: ["Watching the ball flight instead of their swing", "Tired legs", "Ready position that is too tall"],
    fixes: ["Call the hop", "Lower the ready position", "Recover before you expect the next ball"],
    drills: ["split-call", "mini"],
    stroke: "forehand",
    at: 0.12
  },
  {
    id: "sail",
    name: "Ball sails long",
    see: "The ball leaves the racquet high and does not come down in the court.",
    causes: ["Face open to the sky", "Path level, with no topspin", "Falling backward"],
    fixes: ["Finish over the shoulder so the path is up the ball", "Check the grip has not slipped to continental on a topspin forehand", "Land the weight forward"],
    drills: ["drop-fh", "cross-ten"],
    stroke: "forehand",
    at: 0.88
  },
  {
    id: "fh-grip-serve",
    name: "Forehand grip on the serve",
    see: "The serve pushes into the net or the arm collapses.",
    causes: ["Eastern or western grip", "No racquet drop", "Toss behind the head"],
    fixes: ["Continental grip", "Build the trophy and the drop", "Toss in front and land forward"],
    drills: ["toss-catch", "serve-targets"],
    stroke: "serve",
    at: 0.4
  },
  {
    id: "toss-back",
    name: "Toss too far back",
    see: "You arch and fall away. The ball hits the frame or floats.",
    causes: ["Tossing hand drifts behind the head", "Trying to see a huge back-scratch", "Feet facing the net"],
    fixes: ["Catch the toss in front of the hitting shoulder", "Side-on stance", "Serve three balls and look at the landing foot"],
    drills: ["toss-catch", "serve-targets"],
    stroke: "serve",
    at: 0.78
  },
  {
    id: "wrist-volley",
    name: "Wristy volley",
    see: "The racquet head flips past the wrist. The ball sprays.",
    causes: ["A groundstroke swing at the net", "Racquet started too low", "Hitting from the back foot"],
    fixes: ["Catch the ball on the strings", "Step and punch a few inches", "Bend the knees on low balls"],
    drills: ["volley-catch"],
    stroke: "volley",
    at: 0.72
  },
  {
    id: "float-slice",
    name: "Slice that sits up",
    see: "The slice pops up and the other player hits a forehand at you.",
    causes: ["No forward weight", "Chopping only down", "Face too open"],
    fixes: ["Step through the slice", "High takeback so you can go forward and down", "Aim deeper than you think"],
    drills: ["slice-lane", "approach"],
    stroke: "slice",
    at: 0.7
  },
  {
    id: "stand-up",
    name: "Standing up through contact",
    see: "The knees lock as you hit. The ball is short or in the net.",
    causes: ["Ready position too tall", "No load", "Reaching instead of stepping"],
    fixes: ["Keep the knee bend you had in the load", "Step to the height of the ball", "Shadow the drop and feel the legs"],
    drills: ["shadow", "drop-fh"],
    stroke: "forehand",
    at: 0.5
  },
  {
    id: "no-recover",
    name: "No recovery",
    see: "A good shot, then you are still watching it when the reply comes.",
    causes: ["Admiring contact", "Unclear next position", "Finish held too long"],
    fixes: ["One recovery step before the ball crosses the net", "Racquet back to ready", "Know the pattern so the recovery has a destination"],
    drills: ["cross-ten", "inside-out"],
    stroke: "return",
    at: 1
  },
  {
    id: "decel",
    name: "Decelerating through the ball",
    see: "The racquet slows down at contact. The ball lands short.",
    causes: ["Trying to guide", "Fear of hitting long", "No finish"],
    fixes: ["Commit to the finish over the shoulder", "Aim deeper with more spin, not a softer arm", "Count only balls that pass the service line"],
    drills: ["cross-ten", "drop-fh"],
    stroke: "forehand",
    at: 1
  }
];
function tasks(week, session, lines) {
  return lines.map((text, i) => ({ id: `w${week}s${session}t${i}`, text }));
}
var PLAN = [
  {
    week: 1,
    level: "beginner",
    theme: "Ready, split, and a rally ball",
    sessions: [
      {
        name: "Positions",
        tasks: tasks(1, 0, [
          "Eight minutes of shadow swings, pausing at turn and contact",
          "Ready position check: racquet up, knees soft",
          "Note one mistake you actually saw"
        ])
      },
      {
        name: "Split and mini rally",
        tasks: tasks(1, 1, [
          "Split-step call, 20 hops",
          "Mini-tennis, try for 10 in a row",
          "Recover to the middle after every ball"
        ])
      },
      {
        name: "Forehand window",
        tasks: tasks(1, 2, [
          "Drop-feed forehands, 30 balls",
          "Count only the ones that pass the service line",
          "Film or freeze one contact and check it is in front"
        ])
      }
    ]
  },
  {
    week: 2,
    level: "beginner",
    theme: "Both groundstrokes",
    sessions: [
      {
        name: "Two-handed backhand",
        tasks: tasks(2, 0, [
          "Grip set with both hands before any feed",
          "Backhand freeze, 15 reps",
          "Ten cooperative backhands crosscourt"
        ])
      },
      {
        name: "Forehand shape",
        tasks: tasks(2, 1, [
          "Unit turn before the drop, every ball",
          "Finish over the shoulder and hold it",
          "Alternate forehand and backhand feeds"
        ])
      },
      {
        name: "Rally",
        tasks: tasks(2, 2, [
          "Crosscourt forehands, try for 10",
          "Crosscourt backhands, try for 10",
          "Write down which wing broke down and why"
        ])
      }
    ]
  },
  {
    week: 3,
    level: "intermediate",
    theme: "Serve and return",
    sessions: [
      {
        name: "Toss",
        tasks: tasks(3, 0, [
          "Fifteen toss-and-catch reps in front of the hitting shoulder",
          "Continental grip check before every toss",
          "No full swing until 10 catches are clean"
        ])
      },
      {
        name: "Second serve",
        tasks: tasks(3, 1, [
          "Trophy and drop, slow, 10 shadows",
          "Twelve serves to a big target in the box",
          "Check the landing foot finished forward"
        ])
      },
      {
        name: "Return",
        tasks: tasks(3, 2, [
          "Split as the toss peaks",
          "Block first serves crosscourt",
          "Step in on second serves and hit past the service line"
        ])
      }
    ]
  },
  {
    week: 4,
    level: "intermediate",
    theme: "Short ball, slice, and volley",
    sessions: [
      {
        name: "Volley punch",
        tasks: tasks(4, 0, [
          "Twenty volley catches",
          "Forehand and backhand punch to the feet",
          "Racquet back to ready between balls"
        ])
      },
      {
        name: "Slice",
        tasks: tasks(4, 1, [
          "High takeback on every slice",
          "Twelve slices past the service line",
          "Notice whether the ball sat up \u2014 if it did, step through more"
        ])
      },
      {
        name: "Put it in a rally",
        tasks: tasks(4, 2, [
          "Rally crosscourt, then one player slices and comes forward",
          "The net player plays one volley",
          "Switch roles"
        ])
      }
    ]
  },
  {
    week: 5,
    level: "advanced",
    theme: "Patterns",
    sessions: [
      {
        name: "Inside-out",
        tasks: tasks(5, 0, [
          "Eight inside-out forehands with a recovery step",
          "The recovery starts before their contact",
          "No winner attempts until the recovery is on time"
        ])
      },
      {
        name: "Serve plus one",
        tasks: tasks(5, 1, [
          "Pick the serve target and the next ball before the toss",
          "Ten points, second serve allowed",
          "If the pattern breaks, name the shot that broke it"
        ])
      },
      {
        name: "Overhead",
        tasks: tasks(5, 2, [
          "Ten overheads from a lob feed",
          "Point with the off hand on every one",
          "Close one step after contact"
        ])
      }
    ]
  },
  {
    week: 6,
    level: "advanced",
    theme: "Points",
    sessions: [
      {
        name: "First strike",
        tasks: tasks(6, 0, [
          "One serve target for a whole game of 4 points",
          "Returns aimed crosscourt only",
          "Score the game, then switch the target"
        ])
      },
      {
        name: "Defense to offense",
        tasks: tasks(6, 1, [
          "From a deep ball, hit high and deep crosscourt",
          "Recover, then attack the next short ball",
          "Eight sequences"
        ])
      },
      {
        name: "Match set",
        tasks: tasks(6, 2, [
          "Play points. Between points, use one routine: breathe, racquet, plan.",
          "After the set, log what the errors actually were",
          "Pick one fault from the list to take into next week"
        ])
      }
    ]
  }
];
var QUIZ = [
  {
    q: "When should a rally split step land?",
    a: ["After your own contact", "As the opponent strikes the ball", "When the ball bounces on your side", "Only on the serve"],
    c: 1,
    level: "beginner"
  },
  {
    q: "Where is forehand contact, relative to your body?",
    a: ["Beside the back hip", "Behind the body", "Ahead of the front hip", "Over the opposite shoulder"],
    c: 2,
    level: "beginner"
  },
  {
    q: "Which grip is the serve built on?",
    a: ["Western", "Semi-western", "Continental", "Two-handed"],
    c: 2,
    level: "beginner"
  },
  {
    q: "A two-handed backhand that meets the ball beside the belly is usually\u2026",
    a: ["Perfect", "Late", "Too much topspin", "A volley"],
    c: 1,
    level: "beginner"
  },
  {
    q: "What does the tossing arm do at the trophy?",
    a: ["It has already dropped to the pocket", "It stays up while the knees bend", "It swings at the ball", "It holds the racquet"],
    c: 1,
    level: "intermediate"
  },
  {
    q: "A volley backswing should be\u2026",
    a: ["A full loop like a groundstroke", "Almost none \u2014 a short turn and a punch", "A high-to-low slice", "A two-handed finish"],
    c: 1,
    level: "intermediate"
  },
  {
    q: "A slice floats and sits up. What is the first fix?",
    a: ["Swing harder across", "Step through so the path goes forward and down", "Switch to a western grip", "Jump at contact"],
    c: 1,
    level: "intermediate"
  },
  {
    q: "On a return of a big first serve, the better default is\u2026",
    a: ["A full rally swing at a sideline", "A compact block crosscourt deep", "An overhead", "A drop shot"],
    c: 1,
    level: "intermediate"
  },
  {
    q: "You land the serve falling backward. What does that say?",
    a: ["The toss was too far behind you", "The grip was too loose", "The ball had too much topspin", "The net is too high"],
    c: 0,
    level: "advanced"
  },
  {
    q: "An inside-out forehand pattern is not finished until\u2026",
    a: ["The ball looks pretty", "You have recovered toward the middle", "You switch grips", "You approach the net every time"],
    c: 1,
    level: "advanced"
  },
  {
    q: "Heavy topspin comes mainly from\u2026",
    a: ["A wrist snap at the ball", "A low-to-high path and leg drive", "A continental grip and a chop", "Hitting down on the ball"],
    c: 1,
    level: "advanced"
  },
  {
    q: "On a lob that is going to land behind you, the smart overhead is often\u2026",
    a: ["A running flat swipe", "Letting it bounce, then setting", "A drop shot", "A two-handed punch"],
    c: 1,
    level: "advanced"
  }
];
var LEVELS = [
  { id: "beginner", label: "Beginner", line: "Ready position, contact in front, a rally you can count." },
  { id: "intermediate", label: "Intermediate", line: "Serve, return, slice, and a volley that is a punch." },
  { id: "advanced", label: "Advanced", line: "Patterns, first-strike tennis, recovery before the applause." }
];
function proById(id) {
  return PROS[id];
}
export {
  DRILLS,
  FAULTS,
  GRIPS,
  LEVELS,
  PLAN,
  PROS,
  QUIZ,
  SPECS,
  STROKES,
  STROKE_MAP,
  proById,
  strokeById
};
