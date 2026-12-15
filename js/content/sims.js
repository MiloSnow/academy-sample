/* Branching simulations inside the module quizzes (added Dec 15, 2026, v0.18.0).
   One is drawn at random per quiz attempt. Each choice: pts 2 (best), 1 (partial), 0 (weak); fx = change to the
   Engagement, Trust and Results meters; res = what happens next (shown at once); why = debrief (shown after submitting).
   Source: drafts/simulations/ (edit there and regenerate with gen.py). */
COURSE.sims = {
 "m1": [
  {
   "id": "m1x1",
   "title": "\"We need a two-day customer service course\"",
   "setting": "In person",
   "role": "You are the training lead at a regional insurance company.",
   "brief": "A contact center manager stops you in the hallway: \"My team's call quality scores have dropped for six weeks. I need a two-day customer service course for all 22 agents, starting next week.\"",
   "start": "a",
   "nodes": {
    "a": {
     "text": "The manager is waiting for your answer.",
     "q": "What do you do first?",
     "choices": [
      {
       "t": "Ask for the scorecards and the timeline: when scores dropped, on which criteria, for which agents, and what changed around that time.",
       "pts": 2,
       "fx": [
        0,
        1,
        1
       ],
       "res": "The manager sends the scorecards. The drop started the week a new CRM screen went live, and most of it is on one criterion: \"confirms the customer's details.\"",
       "why": "Analyze the performance gap and its cause before you choose a solution. Data on when, where and who points to the real cause.",
       "next": "b1"
      },
      {
       "t": "Send the agents a quick survey asking what training they would find most useful.",
       "pts": 1,
       "fx": [
        1,
        0,
        0
       ],
       "res": "Agents ask for \"less pressure\" and \"better tools.\" Useful clues, but you still don't know where the scores dropped or why.",
       "why": "Learner input helps, but preferences are not a performance analysis. Start with data on the gap itself.",
       "next": "b2"
      },
      {
       "t": "Book a room for next week and start building the two-day course.",
       "pts": 0,
       "fx": [
        -1,
        -1,
        -2
       ],
       "res": "On day one, agents tell you the problem is the new CRM screen, not their service skills. The team has lost two days on the phones.",
       "why": "Training was assumed, not diagnosed. No course can fix a tool or process problem.",
       "next": "b2"
      }
     ]
    },
    "b1": {
     "text": "You sit with three agents for an hour. The new CRM screen hides the customer's details on a second tab, so agents skip the check when the queue is long. Two newer agents also aren't sure of the verification steps.",
     "q": "What do you recommend to the manager?",
     "choices": [
      {
       "t": "A blended fix: ask IT to move the fields onto the main screen, send everyone a one-page job aid today, and run a short practice session only for the two newer agents.",
       "pts": 2,
       "fx": [
        1,
        1,
        2
       ],
       "res": "IT agrees to change the screen in two weeks. The job aid goes out the same day, and the newer agents practice on realistic calls.",
       "why": "Each cause gets its own fix: the tool (environment), the steps (information, as a job aid) and the skill gap (training, only for the people who need it).",
       "next": "c"
      },
      {
       "t": "Run the verification training for all 22 agents and mention the screen problem to IT.",
       "pts": 1,
       "fx": [
        -1,
        0,
        0
       ],
       "res": "Experienced agents sit through steps they already know. The screen issue waits in IT's queue.",
       "why": "Training everyone for a two-person skill gap costs time, and the biggest cause needs a non-training fix you should drive.",
       "next": "c"
      },
      {
       "t": "Tell the manager it isn't a training issue and close the request.",
       "pts": 0,
       "fx": [
        0,
        -2,
        -1
       ],
       "res": "The manager feels brushed off, and the two newer agents still don't know the steps.",
       "why": "Part of the gap was a real skill gap. Saying \"not training\" is right for the tool, but you still owe a full recommendation.",
       "next": "c"
      }
     ]
    },
    "b2": {
     "text": "Two weeks later the manager forwards the scores again: still down. A team lead mentions that complaints started \"right after the CRM update.\"",
     "q": "What do you do now?",
     "choices": [
      {
       "t": "Go back to the manager, say what you missed, and propose a quick performance analysis: the data, an hour of observation and a talk with agents.",
       "pts": 2,
       "fx": [
        0,
        1,
        1
       ],
       "res": "The manager appreciates the honesty. Observation shows the new screen hides the customer's details, and two newer agents aren't sure of the steps.",
       "why": "Owning the miss and diagnosing the cause rebuilds trust and gets you to the real fix.",
       "next": "c"
      },
      {
       "t": "Add a CRM module to the course and run it again.",
       "pts": 1,
       "fx": [
        -1,
        0,
        0
       ],
       "res": "Agents learn where the fields are, but under queue pressure they still skip the second tab.",
       "why": "Closer, but it is still a training fix for a problem that is mostly about the tool.",
       "next": "c"
      },
      {
       "t": "Tell the manager the agents aren't applying what they learned.",
       "pts": 0,
       "fx": [
        -1,
        -2,
        -1
       ],
       "res": "The manager escalates to your director, frustrated that training \"didn't work.\"",
       "why": "Blaming learners skips the analysis. Tools and processes are common causes of performance gaps.",
       "next": "c"
      }
     ]
    },
    "c": {
     "text": "A month later the manager asks you to brief their director on what changed.",
     "q": "How do you report it?",
     "choices": [
      {
       "t": "Show the score trend before and after, which fix went with which cause, and what you will keep watching.",
       "pts": 2,
       "fx": [
        0,
        1,
        2
       ],
       "res": "The director asks you to use the same approach for the next request from their area.",
       "why": "Linking results to causes shows business value, and teaches stakeholders to bring you problems instead of ready-made solutions.",
       "next": null
      },
      {
       "t": "Share attendance numbers and the agents' satisfaction ratings.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "The director nods, then asks whether call quality actually improved.",
       "why": "Attendance and reactions are useful, but leaders care about performance and results.",
       "next": null
      },
      {
       "t": "Skip the briefing: the scores speak for themselves.",
       "pts": 0,
       "fx": [
        0,
        -1,
        -1
       ],
       "res": "Nobody connects the change to your work, and the next request arrives as another \"two-day course.\"",
       "why": "Without closing the loop, stakeholders keep ordering training instead of asking for help with a problem.",
       "next": null
      }
     ]
    }
   },
   "end": {
    "good": "Call quality recovered within a month, and the manager now brings you problems to diagnose instead of courses to deliver.",
    "mixed": "Scores improved, but time and some trust were lost along the way.",
    "poor": "Scores stayed flat, and training took the blame for a tool problem."
   },
   "lookup": [
    "m1l4",
    "m1l3"
   ]
  },
  {
   "id": "m1x2",
   "title": "Twelve new supervisors before peak season",
   "setting": "Blended",
   "role": "You are the only trainer for a logistics company with four warehouses.",
   "brief": "Twelve newly promoted shift supervisors, three at each warehouse, need to be ready in three weeks, when peak season starts. They need company policies, safety rules and the basics of leading a shift. Sites can't spare people for long.",
   "start": "a",
   "nodes": {
    "a": {
     "text": "The operations director wants your plan by Friday.",
     "q": "How do you plan the delivery?",
     "choices": [
      {
       "t": "Blend it: short e-learning on policies they can do on shift, two live virtual workshops on leading a shift, and on-the-floor practice with an experienced supervisor at each site.",
       "pts": 2,
       "fx": [
        1,
        1,
        2
       ],
       "res": "The director approves. Sites keep their staffing, and the first workshop is booked for Monday.",
       "why": "Each format does what it's best at: self-paced for information, live sessions for discussion and practice, on-the-job for real application.",
       "next": "b1"
      },
      {
       "t": "Bring all twelve to head office for a three-day classroom course.",
       "pts": 1,
       "fx": [
        1,
        -1,
        0
       ],
       "res": "The energy is great, but four sites run short-staffed for three days, and two site managers complain to the director.",
       "why": "Classroom training is strong for practice and relationships, but here cost and timing outweigh it. A blend gets the benefits with less disruption.",
       "next": "b2"
      },
      {
       "t": "Send them the policy manual and a recorded webinar to work through on their own.",
       "pts": 0,
       "fx": [
        -2,
        0,
        -1
       ],
       "res": "Most of them skim it. In week one, two supervisors mishandle a safety stop.",
       "why": "Self-study can cover information, but leadership and safety skills need practice and feedback.",
       "next": "b2"
      }
     ]
    },
    "b1": {
     "text": "First live workshop. Dana has ten years on the warehouse floor and keeps saying, \"I already know this.\" Luis, newly hired from outside, hasn't said a word.",
     "q": "What do you do?",
     "choices": [
      {
       "t": "Ask Dana to share a real story about a hard shift, use it as the case for the session, and pair her with Luis for the practice task.",
       "pts": 2,
       "fx": [
        2,
        1,
        1
       ],
       "res": "Dana's story becomes the session's case study, and Luis asks his first question during the pair work.",
       "why": "Using learners' experience is one of the elements of effective training. It engages the expert and gives the newcomer a model.",
       "next": "c"
      },
      {
       "t": "Stick to the plan and check in with Dana privately at the break.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "Dana is polite at the break but still checked out. Luis stays quiet.",
       "why": "A private check-in is respectful, but you missed the chance to put her experience to work for the group.",
       "next": "c"
      },
      {
       "t": "Remind the group that everyone has to cover the material, whatever their experience.",
       "pts": 0,
       "fx": [
        -2,
        -1,
        0
       ],
       "res": "Dana goes quiet, and the rest of the group gets cautious.",
       "why": "Adults bring experience to training. Dismissing it costs engagement and trust.",
       "next": "c"
      }
     ]
    },
    "b2": {
     "text": "After week one, two site managers email the director: the plan isn't working for them. Supervisors are either away from the floor or struggling on their own.",
     "q": "How do you respond?",
     "choices": [
      {
       "t": "Rework the plan into a blend: move policies to short e-learning, keep live practice in two short workshops, and add on-the-floor coaching at each site.",
       "pts": 2,
       "fx": [
        1,
        1,
        1
       ],
       "res": "The site managers agree to the coaching hours, and the remaining two weeks run smoothly.",
       "why": "Adapting the delivery mix to the constraints is a core trainer competency.",
       "next": "c"
      },
      {
       "t": "Keep the plan and send everyone a frequently asked questions document.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "The FAQ helps a little, but the site managers' concerns remain.",
       "why": "A job aid is useful, but it doesn't fix a format that doesn't fit.",
       "next": "c"
      },
      {
       "t": "Explain that the plan was approved and stick to it.",
       "pts": 0,
       "fx": [
        -1,
        -2,
        -1
       ],
       "res": "The director asks you to rework the plan anyway, now with less time.",
       "why": "Defending a plan that isn't working costs trust. Evaluate and adjust.",
       "next": "c"
      }
     ]
    },
    "c": {
     "text": "Peak season starts next week.",
     "q": "How will you know whether the program worked?",
     "choices": [
      {
       "t": "Agree with the site managers on two or three on-the-job measures, such as safety stops handled correctly and shift handover quality, and check them at 30 and 60 days.",
       "pts": 2,
       "fx": [
        0,
        1,
        2
       ],
       "res": "At 60 days, safety incidents on new supervisors' shifts are down by a third, and you have the numbers to show it.",
       "why": "Measuring behavior and results on the job, with the managers who see it, is what shows whether training made a difference.",
       "next": null
      },
      {
       "t": "Send a satisfaction survey at the end of the program.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "Ratings are good, but nobody can say whether shifts are running better.",
       "why": "Reactions are worth collecting, but they don't show performance on the job.",
       "next": null
      },
      {
       "t": "Report how many supervisors completed the e-learning.",
       "pts": 0,
       "fx": [
        0,
        -1,
        -1
       ],
       "res": "Completion is 100 percent. The director asks what that changed.",
       "why": "Completion counts activity, not impact.",
       "next": null
      }
     ]
    }
   },
   "end": {
    "good": "All twelve supervisors are running shifts confidently, and the director wants the same model for next year's promotions.",
    "mixed": "The supervisors got there, but the program needed fixes along the way.",
    "poor": "Peak season started with underprepared supervisors and frustrated site managers."
   },
   "lookup": [
    "m1l2",
    "m1l1",
    "m1l3"
   ]
  }
 ],
 "m2": [
  {
   "id": "m2x1",
   "title": "The lockout procedure update",
   "setting": "In person",
   "role": "You are a plant trainer at a food manufacturer.",
   "brief": "The lockout/tagout procedure has a new step 4, added after a near miss at a sister plant. You have 90 minutes with 15 maintenance technicians who average 15 years on the job. Their supervisor says, \"They'll want the sign-off sheet and nothing else.\"",
   "start": "a",
   "nodes": {
    "a": {
     "text": "The technicians file in with coffee and sit at the back.",
     "q": "How do you open the session?",
     "choices": [
      {
       "t": "Start with why it changed: describe the near miss, then ask what they think went wrong and what they've seen on their own lines.",
       "pts": 2,
       "fx": [
        2,
        1,
        1
       ],
       "res": "Two technicians share near misses of their own. People move their chairs forward.",
       "why": "Adults need to know why before they learn, and they learn through their own experience. The near miss gives both.",
       "next": "b1"
      },
      {
       "t": "Open with a short quiz on the current procedure to find the gaps.",
       "pts": 1,
       "fx": [
        0,
        -1,
        0
       ],
       "res": "Scores are high. A few technicians feel tested and fold their arms.",
       "why": "Checking prior knowledge is sound, but leading with a test can feel like a challenge to experienced people. Lead with the why.",
       "next": "b2"
      },
      {
       "t": "Walk through all 40 slides on the new procedure first and take questions at the end.",
       "pts": 0,
       "fx": [
        -2,
        -1,
        -1
       ],
       "res": "By slide 15, phones are out. Nobody has questions at the end.",
       "why": "A lecture ignores the technicians' experience and their need to know why. It is the opposite of andragogy.",
       "next": "b2"
      }
     ]
    },
    "b1": {
     "text": "As you introduce step 4, a senior technician says, \"Step 4 is pointless. We've never had a problem in twenty years.\" Others nod.",
     "q": "How do you respond?",
     "choices": [
      {
       "t": "Thank him, ask what risk he thinks step 4 is meant to cover, then look at the near-miss timeline together and let the group test whether step 4 would have stopped it.",
       "pts": 2,
       "fx": [
        1,
        2,
        1
       ],
       "res": "The group traces the near miss and concludes that step 4 would have caught it. The senior technician says, \"Fair enough, that one could happen here.\"",
       "why": "Critical reflection on an assumption, using evidence and discussion, is how transformational learning shifts a belief.",
       "next": "c"
      },
      {
       "t": "Note it on a parking lot sheet and promise to come back to it later.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "The session moves on, but the doubt stays in the room.",
       "why": "A parking lot keeps the flow, but this objection is the heart of the session. It deserves the discussion now.",
       "next": "c"
      },
      {
       "t": "Tell him it's company policy and isn't up for debate.",
       "pts": 0,
       "fx": [
        -1,
        -2,
        0
       ],
       "res": "He stops talking. After the session you hear him say, \"Another box to tick.\"",
       "why": "Shutting down a challenge loses the chance to change a belief, and costs trust with the whole group.",
       "next": "c"
      }
     ]
    },
    "b2": {
     "text": "Forty-five minutes in, several technicians are on their phones. One asks, \"Can we just sign the sheet?\"",
     "q": "What do you do?",
     "choices": [
      {
       "t": "Stop the slides, hand out lockout kits and have pairs walk through the new procedure on the training panel, step 4 included.",
       "pts": 2,
       "fx": [
        2,
        1,
        1
       ],
       "res": "Hands are busy and the conversation turns practical. One pair finds a panel where step 4 matters most.",
       "why": "Concrete experience is the entry point to Kolb's cycle. Doing the task engages experienced hands-on learners far more than slides.",
       "next": "c"
      },
      {
       "t": "Call an early break and hope the energy comes back.",
       "pts": 1,
       "fx": [
        1,
        0,
        0
       ],
       "res": "Energy lifts for ten minutes, then drops again when the slides return.",
       "why": "A break helps attention, but the design is the problem. Change the activity, not just the timing.",
       "next": "c"
      },
      {
       "t": "Remind them that sign-off depends on paying attention.",
       "pts": 0,
       "fx": [
        -1,
        -1,
        0
       ],
       "res": "Phones go away, but nobody engages.",
       "why": "Pressure gets compliance, not learning.",
       "next": "c"
      }
     ]
    },
    "c": {
     "text": "The hands-on practice is done. You have 15 minutes left.",
     "q": "How do you close so it sticks?",
     "choices": [
      {
       "t": "Debrief: what did you notice, what does step 4 protect against, and where will you use it this week? Then schedule a three-question check in two weeks.",
       "pts": 2,
       "fx": [
        1,
        0,
        2
       ],
       "res": "Technicians name the specific lines where step 4 matters. The two-week check shows that 14 of 15 remember it.",
       "why": "Reflection and drawing principles complete Kolb's cycle, and spaced retrieval makes the new step last.",
       "next": null
      },
      {
       "t": "Summarize the key steps yourself and hand out the procedure card.",
       "pts": 1,
       "fx": [
        0,
        0,
        1
       ],
       "res": "The card is useful, but the technicians leave without having made sense of it themselves.",
       "why": "A job aid helps on the job, but learners should do the reflecting, not the trainer.",
       "next": null
      },
      {
       "t": "Collect the sign-off sheets and finish early.",
       "pts": 0,
       "fx": [
        0,
        0,
        -1
       ],
       "res": "Everyone leaves happy. A month later an audit finds step 4 skipped on two lines.",
       "why": "Without reflection and follow-up, new habits fade fast.",
       "next": null
      }
     ]
    }
   },
   "end": {
    "good": "The technicians own the new step, and the audit a month later finds it used on every line.",
    "mixed": "The new step is mostly in use, but the session lost some of the group along the way.",
    "poor": "The technicians signed the sheet, and the old habits stayed."
   },
   "lookup": [
    "m2l2",
    "m2l3",
    "m2l4"
   ]
  },
  {
   "id": "m2x2",
   "title": "Twelve new products in three weeks",
   "setting": "Virtual",
   "role": "You train customer service reps for a telecom company.",
   "brief": "Forty reps across two sites must know twelve new plans and devices by launch day, three weeks from now. Last launch, reps forgot most of a two-hour product session within days.",
   "start": "a",
   "nodes": {
    "a": {
     "text": "The launch manager asks how you'll make it stick this time.",
     "q": "How do you plan the training?",
     "choices": [
      {
       "t": "Three 40-minute virtual sessions a week apart, each opening with a quick recall quiz on the last one and mixing cases from different products.",
       "pts": 2,
       "fx": [
        1,
        1,
        2
       ],
       "res": "The launch manager likes the plan and the reps' supervisors block the time.",
       "why": "Spacing, retrieval practice and interleaving are the most reliable ways to make learning last.",
       "next": "b1"
      },
      {
       "t": "One two-hour session with a detailed comparison table for each product.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "The table is useful, but two hours of product detail in one sitting overloads people.",
       "why": "A comparison table is a good job aid, but cramming everything into one session is what failed last time.",
       "next": "b2"
      },
      {
       "t": "Record a 90-minute walkthrough for reps to watch before launch.",
       "pts": 0,
       "fx": [
        -1,
        0,
        -1
       ],
       "res": "Watch data shows most reps stop after 20 minutes.",
       "why": "Passive viewing with no practice or recall is the least effective way to learn product knowledge.",
       "next": "b2"
      }
     ]
    },
    "b1": {
     "text": "Session 2 opens with a five-question recall quiz. The average is 55 percent. A rep types in chat, \"Quizzes make me nervous.\"",
     "q": "What do you do?",
     "choices": [
      {
       "t": "Explain that trying to recall is what makes memory stick, keep the quizzes anonymous and ungraded, and go over the most-missed questions together.",
       "pts": 2,
       "fx": [
        1,
        1,
        1
       ],
       "res": "The rep replies with a thumbs up. Session 3's quiz average is 78 percent.",
       "why": "Low-stakes retrieval practice works best when learners understand why and don't fear it.",
       "next": "c"
      },
      {
       "t": "Make the quizzes optional for anyone who prefers them.",
       "pts": 1,
       "fx": [
        1,
        0,
        0
       ],
       "res": "Half the group skips the quiz, mostly the ones who needed it.",
       "why": "Keeping stress low is right, but making retrieval optional loses its benefit.",
       "next": "c"
      },
      {
       "t": "Drop the quizzes and present session 1 again.",
       "pts": 0,
       "fx": [
        0,
        0,
        -1
       ],
       "res": "Reps feel reassured, but launch-day recall is no better than last time.",
       "why": "Re-reading and re-presenting feel productive but build much less memory than retrieval.",
       "next": "c"
      }
     ]
    },
    "b2": {
     "text": "Launch week. Reps keep mixing up two similar plans on live calls, and complaints are coming in.",
     "q": "What do you do?",
     "choices": [
      {
       "t": "Run a 20-minute virtual drill that mixes cases for both plans so reps have to tell them apart, then send a one-page comparison job aid.",
       "pts": 2,
       "fx": [
        1,
        1,
        2
       ],
       "res": "Mix-ups drop sharply by the end of the week.",
       "why": "Interleaving similar items teaches people to discriminate between them, and a job aid supports them on live calls.",
       "next": "c"
      },
      {
       "t": "Email the product sheets to everyone again.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "A few reps check them, but the mix-ups continue.",
       "why": "Information helps, but practice telling the plans apart is what's missing.",
       "next": "c"
      },
      {
       "t": "Ask the reps to rewatch the recording.",
       "pts": 0,
       "fx": [
        -1,
        0,
        -1
       ],
       "res": "Almost nobody does, and complaints continue.",
       "why": "More passive content doesn't fix a discrimination problem.",
       "next": "c"
      }
     ]
    },
    "c": {
     "text": "Two weeks after launch.",
     "q": "How do you keep the knowledge from fading?",
     "choices": [
      {
       "t": "Send a three-question recall quiz each week for a month, with feedback, focusing on the items people miss most.",
       "pts": 2,
       "fx": [
        0,
        0,
        2
       ],
       "res": "Accuracy on calls holds steady, and you can see which products still need work.",
       "why": "Spaced retrieval after training is what moves knowledge into long-term memory.",
       "next": null
      },
      {
       "t": "Post all the materials on the intranet for reference.",
       "pts": 1,
       "fx": [
        0,
        0,
        0
       ],
       "res": "The page gets some visits, mostly in the first week.",
       "why": "A reference is useful but doesn't prevent forgetting.",
       "next": null
      },
      {
       "t": "Nothing more. The launch is done.",
       "pts": 0,
       "fx": [
        0,
        -1,
        -1
       ],
       "res": "Within a month, error rates creep back up.",
       "why": "Without follow-up, most of what was learned fades within weeks.",
       "next": null
      }
     ]
    }
   },
   "end": {
    "good": "Reps handled the launch confidently, and accuracy held for months afterward.",
    "mixed": "The launch went reasonably, but some knowledge faded or needed rescuing.",
    "poor": "Like last time, most of the product knowledge was gone within weeks."
   },
   "lookup": [
    "m2l8",
    "m2l6"
   ]
  }
 ]
};
