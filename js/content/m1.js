/* Module 1: Foundations of Effective Training */
COURSE.addModule({
  id: "m1",
  number: 1,
  title: "Foundations of Effective Training",
  minutes: 100,
  summary: "What effective trainers do differently, the main ways training is delivered today, the five core competencies of a trainer, and how to tell when training is the right answer to a performance problem.",
  capabilities: ["Training Delivery & Facilitation", "Instructional Design", "Evaluating Impact", "Performance Improvement"],
  objectives: [
    "Describe the five elements that distinguish effective trainers.",
    "Select an appropriate training format for a given learning need.",
    "Explain the five core competencies of an effective trainer.",
    "Determine whether a performance gap is a training issue or a non-training issue."
  ],
  lessons: [
    {
      id: "m1l1",
      title: "Five Elements of Effective Training",
      minutes: 15,
      hook: "Recall a trainer who stood out, for better or for worse. What exactly made the difference?",
      objectives: [
        "List the five elements that distinguish effective trainers.",
        "Recognize each element in a training scenario."
      ],
      media: {
        type: "video",
        src: "media/video/m1-l1-elements.mp4",
        duration: "2:18",
        transcript: `<p>We've all been there. We've sat in those training sessions, those workshops, those presentations. And I'm willing to bet that you can vividly recall the instructors who stood out, for better or worse. You know that feeling, right? When the trainer is struggling, you instinctively think, "I could do that better." And when they're truly exceptional, you're left wondering, "How can I emulate that?"</p>
<p>So, what does set effective trainers apart? What are the key elements that transform a good session into a truly impactful one? Today, I want to share with you five fundamental principles that define truly effective trainers.</p>
<p>First, they know the fundamentals. This means understanding their participants' learning expectations. They align those expectations with the course's learning objectives, and they prepare themselves to focus on the core content that will deliver those objectives. They don't just wing it; they build a solid foundation.</p>
<p>Second, they are aware of and manage barriers to learning. They anticipate challenges, like the participant with more experience, or potential pushback, and they know how to address them professionally and effectively. They create a safe and inclusive learning environment.</p>
<p>Third, they create a meticulous training session plan. Think of it as a roadmap. This plan ensures they have the necessary resources and that they use their time wisely. It provides structure and direction, preventing the session from veering off course.</p>
<p>Fourth, they implement engaging and practical training activities. They don't just lecture. They get participants actively involved, applying the learning in real time. For example, in a conflict resolution session, they might use role-playing to simulate real-life scenarios. This hands-on approach solidifies understanding and builds confidence.</p>
<p>And finally, fifth, they evaluate and revise their training. Effective trainers understand that their responsibility extends beyond delivering the session. They ensure participants acquire the desired skills, and they continuously adapt and improve their courses based on feedback and evolving needs.</p>
<p>If you want your participants to leave your training with a positive, lasting impact, if you want them to feel empowered and equipped, then remember these five concepts. They are the cornerstones of effective training, and they will make all the difference in your next session.</p>`
      },
      read: `<p>Most people can recall a trainer who stood out. What looks like natural talent is usually five deliberate habits.</p>
<h3>1. They know the fundamentals</h3>
<p>Effective trainers understand what participants expect to learn, align those expectations with the course objectives, and focus their preparation on the core content that delivers those objectives. They do not improvise the essentials.</p>
<h3>2. They anticipate and manage barriers to learning</h3>
<p>They expect challenges, such as a participant with more experience than the trainer, skepticism, or pushback, and they plan professional responses in advance. Their goal is a learning environment that feels safe and inclusive for everyone.</p>
<h3>3. They create a session plan</h3>
<p>A session plan is a roadmap. It confirms the resources needed, allocates time to each activity, and keeps the session on course when discussion wanders.</p>
<h3>4. They use engaging, practical activities</h3>
<p>Participants apply the learning during the session rather than only listening. In a conflict resolution workshop, for example, participants role-play a difficult conversation and receive feedback, which builds both skill and confidence.</p>
<h3>5. They evaluate and revise</h3>
<p>Effective trainers treat delivery as the middle of the job, not the end. They check whether participants acquired the intended skills and use feedback and results to improve the course.</p>
<div class="ex-analogy"><h3>Think of it like… a great chef</h3><p>What looks like talent in a top chef is really preparation: knowing the dish, prepping ingredients, timing each course and tasting along the way. Great trainers are the same. The "magic" in the room comes from habits built before and during the session.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>Workshop:</strong> A trainer expects that one experienced participant may challenge the content, so they plan to invite that person to share a real example instead of debating them.</li><li><strong>eLearning:</strong> A designer replaces three screens of text with a short practice activity and adds a summary screen at the end, so the course has a clear plan, engagement and a close.</li><li><strong>Leader:</strong> A manager running a 20-minute team training writes a simple plan: one goal, two key points, one practice exercise, and how they'll check that it worked.</li></ul></div>`,
      visual: {
        title: "The five elements",
        html: `<ol class="v-steps">
<li><strong>Know the fundamentals</strong><span>Expectations, objectives, core content</span></li>
<li><strong>Manage barriers</strong><span>Anticipate challenges, keep it safe</span></li>
<li><strong>Plan the session</strong><span>Resources, timing, structure</span></li>
<li><strong>Engage and practice</strong><span>Apply the learning in the room</span></li>
<li><strong>Evaluate and revise</strong><span>Confirm skills, improve the course</span></li>
</ol>`
      },
      apply: {
        prompt: "Think of a recent training, meeting or presentation you attended. Which of the five elements was strongest, and which was weakest? What would you change?",
        placeholder: "Strongest element: ... Weakest element: ... I would change...", sample: "Event: a two-hour software rollout session at work.\nStrongest element: Engaging, practical activities. We each entered a real order in the test system, so I could use it the next day.\nWeakest element: The session plan. The first 40 minutes went to slides about the vendor, so we rushed the practice at the end.\nI would change: cut the vendor history to five minutes, move the hands-on practice earlier, and end with a short recap and a job aid."
      },
      check: [
        {
          q: "Which element focuses on anticipating challenges such as a more experienced participant or pushback?",
          options: ["Knowing the fundamentals", "Creating a session plan", "Being aware of and managing barriers to learning", "Implementing engaging activities"],
          answer: 2,
          explain: "Managing barriers to learning means anticipating challenges and planning professional responses that keep the environment safe and inclusive."
        },
        {
          q: "What role does a training session plan play?",
          options: ["It replaces the need for participant feedback", "It allows the trainer to improvise freely", "It ensures resources are ready and time is used well", "It removes the need for structure"],
          answer: 2,
          explain: "The session plan is a roadmap that confirms resources, allocates time and keeps the session on course."
        },
        {
          q: "A trainer has participants role-play a difficult customer call and gives feedback. Which element is this?",
          options: ["Evaluating and revising", "Engaging and practical activities", "Knowing the fundamentals", "Managing barriers"],
          answer: 1,
          explain: "Role-play with feedback is a practical activity that has participants apply the learning during the session."
        },
        {
          q: "What do effective trainers do after delivering a session?",
          options: ["Evaluate whether skills were acquired and revise the course", "Keep the course unchanged for consistency", "Avoid participant feedback to save time", "Move straight to the next topic"],
          answer: 0,
          explain: "The fifth element is to evaluate and revise: confirm the skills were acquired and improve the course based on results and feedback."
        }
      ],
      takeaway: {
        title: "Five-element pre-session checklist",
        html: `<ul class="tk-list"><li>I know what participants expect and how it links to the objectives.</li><li>I have planned responses to the two most likely barriers.</li><li>My session plan lists resources and timing for every segment.</li><li>Participants practice at least once every 20 minutes.</li><li>I know how I will check that the skill was learned.</li></ul>`
      }
    },
    {
      id: "m1l2",
      title: "Types of Training Delivery",
      minutes: 15,
      hook: "Picture the classroom you grew up in. How much of today's workplace training still looks like it?",
      objectives: [
        "Describe five common training formats.",
        "Choose a suitable format for a given learning need."
      ],
      media: {
        type: "video",
        src: "media/video/m1-l2-types.mp4",
        duration: "2:29",
        transcript: `<p>Think back for a moment. Picture yourself in a classroom. Rows of desks, a teacher standing at the front. You're absorbing information, passively listening. Maybe a few questions here and there, but largely, it was a one-way street. That's how many of us experienced learning, and unfortunately, it's how many of us still default to when we're in a training role.</p>
<p>We slip into those familiar habits, those passive models, and we forget that adult learning is fundamentally different. We forget that times have changed.</p>
<p>The good news? They've changed dramatically! Thanks to advancements in learning methodologies and technology, we have the power to create inclusive, interactive, and truly engaging learning environments. We can move beyond the one-way lecture and into dynamic, participatory experiences.</p>
<p>But what do these new environments look like? What are the key ways we can deliver impactful training today? Let's explore five common training occurrences.</p>
<p>First, we have instructor-led training, the familiar classroom setting. But today, it's not about lecturing. It's about creating a two-way dialogue, fostering active participation, and ensuring learners are invested in their own development.</p>
<p>Then there's coaching. This is a personalized approach, focused on helping individuals or small groups improve their performance. The coach acts as a facilitator, guiding learners to discover their own solutions and achieve immediate results.</p>
<p>Next, we have eLearning, or online learning. This breaks down geographical barriers, allowing learners to access content from anywhere, at any time. It's flexible, accessible, and powerful.</p>
<p>Blended learning combines the best of both worlds. It integrates instructor-led sessions with digital or online resources, offering learners control over their pace and path while still providing valuable face-to-face interaction.</p>
<p>And finally, we have microlearning. In today's fast-paced world, attention spans are shrinking. Microlearning delivers content in short, focused bursts, making it easily digestible and accessible on demand.</p>
<p>As you can see, this is an incredibly exciting time to be a trainer. We have a diverse toolbox at our disposal, filled with methods that empower learners and maximize their potential. Let's embrace these opportunities and transform the way we empower others to learn and grow.</p>`
      },
      read: `<p>Many of us learned in classrooms where information flowed one way, from teacher to student. It is easy to slip back into that model when we start training others. Adult learning works differently, and today's trainers have many more ways to deliver it.</p>
<table class="tbl"><thead><tr><th>Format</th><th>What it is</th><th>Best for</th></tr></thead><tbody>
<tr><td><strong>Instructor-led training (ILT)</strong></td><td>A live session, in person or virtual, led by a facilitator. Modern ILT is a two-way dialogue, not a lecture.</td><td>Skills that need practice, discussion and immediate feedback</td></tr>
<tr><td><strong>Coaching</strong></td><td>One-to-one or small-group support in which the coach guides learners to their own solutions.</td><td>Individual performance improvement and leadership growth</td></tr>
<tr><td><strong>eLearning</strong></td><td>Self-paced online learning accessible anywhere, any time.</td><td>Consistent knowledge content for dispersed or large audiences</td></tr>
<tr><td><strong>Blended learning</strong></td><td>A planned mix of live sessions and online resources.</td><td>Programs that combine self-paced knowledge with live practice</td></tr>
<tr><td><strong>Microlearning</strong></td><td>Short, focused learning bursts of a few minutes, available on demand.</td><td>Reinforcement, quick reference and just-in-time support</td></tr>
</tbody></table>
<h3>Choosing a format</h3>
<p>Start from the need, not the format. Ask what learners must be able to do, how much practice and feedback that requires, where learners are located, and how quickly they need it. A skill that requires practice with feedback, such as handling an angry customer, usually needs live practice, even if the background knowledge is delivered online first.</p>
<div class="ex-analogy"><h3>Think of it like… getting around a city</h3><p>You can walk, bike, take the train or drive. None is best; each fits a certain trip. Training formats work the same way. Choose by where the learner needs to go, how fast and how many people are going, not by habit.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>Instructor-led:</strong> A call center teaches de-escalation in live sessions because people need to practice and get feedback in the moment.</li><li><strong>eLearning:</strong> A company with 4,000 employees in 12 countries rolls out a data-privacy update as a 15-minute online module everyone can take on their own schedule.</li><li><strong>Blended and coaching:</strong> A new-manager program uses short online lessons for the basics, two live workshops for practice, and monthly coaching calls to apply it on the job.</li></ul></div>`,
      visual: {
        title: "From one-way to two-way learning",
        html: `<div class="v-spectrum"><div class="v-spec-bar"></div>
<div class="v-spec-labels"><span>Self-directed</span><span>Facilitator-guided</span></div>
<ul class="v-chips"><li>Microlearning</li><li>eLearning</li><li>Blended</li><li>Instructor-led</li><li>Coaching</li></ul></div>`
      },
      apply: {
        prompt: "Choose one skill people in your organization (or a past workplace) need to learn. Which format, or mix of formats, would you use, and why?",
        placeholder: "Skill: ... Format: ... Because...", sample: "Skill: Handling refund requests in our new billing system.\nFormat: Blended. A 15-minute eLearning module covers the policy and screens, so everyone gets the same information at their own pace. Then a 45-minute live session (in person or virtual) lets reps practice real cases with feedback. Finally, team leads do short coaching check-ins during the first two weeks on the job.\nBecause: the policy is knowledge, but processing a refund well is a skill that needs practice and feedback."
      },
      check: [
        {
          q: "What is the primary focus of instructor-led training today?",
          options: ["Delivering lectures efficiently", "Creating a two-way dialogue", "Distributing written materials", "Testing learners frequently"],
          answer: 1,
          explain: "Modern instructor-led training emphasizes two-way dialogue and active participation rather than one-way lecture."
        },
        {
          q: "Which format combines live, face-to-face interaction with online resources?",
          options: ["eLearning", "Microlearning", "Blended learning", "Coaching"],
          answer: 2,
          explain: "Blended learning intentionally combines instructor-led sessions with digital or online resources."
        },
        {
          q: "What is the main advantage of eLearning over a traditional classroom?",
          options: ["Higher instructor control", "Learners can access it anywhere, any time", "It always costs less to build", "It requires no planning"],
          answer: 1,
          explain: "eLearning removes geographic and scheduling barriers so learners can access content when and where they need it."
        },
        {
          q: "A sales team needs a two-minute refresher on a product feature right before customer calls. Which format fits best?",
          options: ["A full-day workshop", "Microlearning", "A six-week blended program", "Executive coaching"],
          answer: 1,
          explain: "Microlearning delivers short, focused content on demand, which suits just-in-time reinforcement."
        },
        {
          q: "What role does a coach play in the coaching format?",
          options: ["Delivering lectures to large groups", "Guiding learners to discover their own solutions", "Grading learner performance", "Writing eLearning modules"],
          answer: 1,
          explain: "A coach acts as a facilitator who helps individuals or small groups find their own solutions and improve performance."
        }
      ],
      takeaway: {
        title: "Format selection questions",
        html: `<ol class="tk-list"><li>What must learners be able to do afterward?</li><li>How much practice and feedback does that need?</li><li>Where are learners, and when can they learn?</li><li>How quickly do they need it?</li><li>What will help them remember and apply it later?</li></ol>`
      }
    },
    {
      id: "m1l3",
      title: "Core Competencies of Effective Trainers",
      minutes: 15,
      hook: "Great trainers make it look effortless. What work happens before and after the session that you never see?",
      objectives: [
        "Explain the five core competencies of an effective trainer.",
        "Relate each competency to a stage of the training process."
      ],
      media: {
        type: "video",
        src: "media/video/m1-l3-competencies.mp4",
        duration: "2:36",
        transcript: `<p>Let's take a mental journey back to a time when you were a participant in a workshop that truly resonated with you. I'm sure, like me, you can still vividly recall the trainer and how they masterfully created a learning environment that allowed you to thrive.</p>
<p>I've had the privilege of witnessing skilled trainers in action, and it never fails to impress me. It's a feeling I know you share, that desire to emulate their abilities, to possess that same level of skill.</p>
<p>These exceptional trainers seem to possess a natural gift, effortlessly commanding the room and guiding participants towards understanding. But what appears as innate talent is actually a carefully cultivated set of core competencies. And today, I want to share those five competencies with you.</p>
<p>First, there's assessing performance needs. Before any content is even delivered, effective trainers identify the performance gaps and set clear benchmarks to measure progress. They understand that training isn't just about delivering information; it's about driving tangible results.</p>
<p>Next, designing the training. While instructional designers often lead this process, impactful trainers take the time to review and adapt the design to meet the specific needs of their participants. They align the content with business objectives, ensuring the training is relevant and impactful.</p>
<p>Then, there's facilitating training. This is where most people begin their training journey. Effective trainers go beyond simply delivering content. They understand the course's intent and expected results, creating engaging experiences that maximize learning.</p>
<p>The fourth competency is supporting the transfer of learning. This is where knowledge translates into action. Effective trainers provide participants with the tools and resources they need to apply their learning on the job, using simulations and real-world scenarios to bridge the gap between theory and practice.</p>
<p>Finally, there's evaluating learning effectiveness. This is an ongoing process, woven throughout the entire training experience. It goes beyond simple "smile sheets" and encompasses knowledge tests, skill demonstrations, and pre- and post-training performance comparisons.</p>
<p>These trainers make it look effortless, but their success is built on a foundation of preparation, dedication, and a relentless focus on strengthening these five core competencies.</p>
<p>This is your opportunity. This is your chance to become the trainer who inspires, who empowers, and who leaves a lasting impact. By developing these competencies, you can elevate your training skills and become the trainer others seek to emulate.</p>`
      },
      read: `<p>What looks like natural talent in a great trainer is a set of competencies that can be learned. Facilitation is the visible part. Four other competencies happen before and after the session.</p>
<h3>1. Assessing performance needs</h3>
<p>Before designing anything, effective trainers identify the performance gap: the difference between what people do now and what they need to do. They set benchmarks so progress can be measured. Lesson 1.4 explores this in depth.</p>
<h3>2. Designing the training</h3>
<p>Instructional designers often lead design, but effective trainers review and adapt it for their participants and align the content with business objectives. Module 4 covers design.</p>
<h3>3. Facilitating training</h3>
<p>This is where most trainers start. Effective facilitators understand the intent and expected results of the course and create experiences that get participants practicing, not just listening. Modules 5 to 7 cover facilitation.</p>
<h3>4. Supporting transfer of learning</h3>
<p>Transfer is the application of learning on the job. Trainers support it with job aids, realistic practice, simulations and follow-up, and by involving managers. Module 8 covers transfer.</p>
<h3>5. Evaluating learning effectiveness</h3>
<p>Evaluation runs through the whole process. It goes beyond satisfaction surveys ("smile sheets") to knowledge checks, skill demonstrations and before-and-after comparisons of job performance. Module 8 introduces Kirkpatrick's four levels of evaluation.</p>
<div class="ex-analogy"><h3>Think of it like… an iceberg</h3><p>Facilitation is the part everyone sees above the water. Underneath are the bigger pieces: assessing needs, designing, evaluating and developing yourself. When the part below the surface is solid, the part on top looks easy.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>Workshop trainer:</strong> Before a conflict-resolution class, the trainer asks three managers what problems they see most. The examples they collect become the role-plays.</li><li><strong>eLearning:</strong> After launching a course, the designer reviews quiz data and finds that most people miss the same question, so they rewrite that section.</li><li><strong>Coach:</strong> Records a short self-review after each coaching session, noting one thing that worked and one to change. That's the self-development competency.</li></ul></div>`,
      visual: {
        title: "Competencies across the training cycle",
        html: `<div class="v-cycle">
<div class="v-cyc-item"><b>1</b><span>Assess needs</span></div>
<div class="v-cyc-item"><b>2</b><span>Design</span></div>
<div class="v-cyc-item v-accent"><b>3</b><span>Facilitate</span></div>
<div class="v-cyc-item"><b>4</b><span>Support transfer</span></div>
<div class="v-cyc-center"><b>5</b><span>Evaluate</span><small>throughout</small></div>
</div>`
      },
      apply: {
        prompt: "Rate yourself from 1 to 5 on each of the five competencies. For your lowest-rated competency, write one action you could take in the next month to strengthen it.",
        placeholder: "Assess needs: _/5, Design: _/5, Facilitate: _/5, Transfer: _/5, Evaluate: _/5. My action: ...", sample: "Assess needs: 2/5, Design: 3/5, Facilitate: 4/5, Transfer: 2/5, Evaluate: 1/5.\nMy lowest is Evaluate.\nMy action: For the next session I run, I'll write down one measurable result before I start (for example, fewer billing errors). Then I'll ask the team lead for the error count one month before and one month after the session and compare them."
      },
      check: [
        {
          q: "Which competency comes first, before any content is designed or delivered?",
          options: ["Evaluating learning effectiveness", "Designing the training", "Assessing performance needs", "Supporting transfer of learning"],
          answer: 2,
          explain: "Assessing performance needs identifies the gap and sets benchmarks before design and delivery begin."
        },
        {
          q: "What is the purpose of supporting the transfer of learning?",
          options: ["To grade participants", "To help participants apply learning on the job", "To shorten the training", "To design new content"],
          answer: 1,
          explain: "Transfer support gives participants the tools, practice and follow-up they need to apply learning in their work."
        },
        {
          q: "Which competency is described as an ongoing process throughout the training experience?",
          options: ["Facilitating training", "Evaluating learning effectiveness", "Designing the training", "Assessing performance needs"],
          answer: 1,
          explain: "Evaluation is woven through the whole process, from pre-assessment to follow-up on job performance."
        },
        {
          q: "When adapting a training design, what should effective trainers align the content with?",
          options: ["Their personal preferences", "Business objectives and participant needs", "The longest available time slot", "Last year's materials"],
          answer: 1,
          explain: "Effective trainers adapt the design to their participants and align it with business objectives, so it stays relevant."
        }
      ],
      takeaway: {
        title: "Beyond the smile sheet",
        html: `<p>For your next session, plan at least one way to measure each of these: <strong>reaction</strong> (did they value it?), <strong>learning</strong> (can they do it in the room?) and <strong>behavior</strong> (are they doing it on the job 30 days later?).</p>`
      }
    },
    {
      id: "m1l4",
      title: "Training Issue or Performance Issue?",
      minutes: 20,
      hook: "A manager says, \"My team keeps making this mistake. They need training.\" Do they?",
      objectives: [
        "Distinguish a training issue from a non-training performance issue.",
        "Match common performance problems to appropriate solutions."
      ],
      media: {
        type: "video",
        src: "media/video/m1-l4-training-vs-performance.mp4",
        duration: "2:21",
        script: `Here's a request every trainer hears sooner or later. A manager says, "My team keeps getting this wrong. They need training."

It sounds reasonable. And it can feel like good news for a trainer, because it means work. But here's the problem. Training solves exactly one kind of problem: a gap in knowledge or skill. If people don't know how to do something, training can help. If they do know how, and they still aren't doing it, the best training program in the world won't fix it. And when it doesn't fix it, leaders often decide that training doesn't work.

So before you design anything, ask one question. Could this person do the task correctly if their job depended on it? This question comes from the performance analysis work of Robert Mager and Peter Pipe. If the answer is no, you likely have a skill or knowledge gap, and training may help. If the answer is yes, the cause is somewhere else.

Where else? A useful map comes from Thomas Gilbert, a founder of the field of human performance technology. Gilbert pointed out that most performance problems come from the work environment, not the individual. The environment includes three things. Information: do people have clear expectations and regular feedback? Resources: do they have the tools, time and processes they need? And incentives: are they rewarded for doing it right, or for doing it fast?

Then there are three individual factors. Knowledge and skills, which is where training fits. Capacity, meaning whether the person is able to do the work. And motivation, meaning whether they want to.

Let's look at a few examples. If people know the task but don't realize they're doing it wrong, the solution is feedback. If they forget steps in a long procedure, give them a job aid, a checklist or a visual guide, rather than asking them to memorize it. If the process itself is confusing, simplify the process, and involve the people who use it. And if expectations are unclear, explain the why behind the task, because adults engage when they understand the reason.

Your job as a trainer isn't to say yes to every training request. It's to find the right solution. Sometimes that's training. Often it's training plus something else. And sometimes it's no training at all. Asking good questions first protects your credibility, saves your organization money, and actually solves the problem.`
      },
      read: `<p>Many organizations assume that if someone is not doing something right, they need more training. It sounds reasonable, and it can feel like job security for a trainer. But training solves exactly one kind of problem: <strong>a gap in knowledge or skill</strong>. When the cause is something else, even an excellent program will fail, and leaders may conclude that training does not work.</p>
<h3>Start with one question</h3>
<p>Robert Mager and Peter Pipe, in their classic work on analyzing performance problems, suggested a simple test: <em>Could the person do it correctly if their job depended on it?</em></p>
<ul>
<li><strong>No:</strong> there is likely a knowledge or skill gap. Training may help.</li>
<li><strong>Yes:</strong> they already can. The cause is something else, and training alone will not fix it.</li>
</ul>
<h3>Look at the whole system</h3>
<p>Thomas Gilbert, a founder of human performance technology, observed that most performance problems come from the work environment rather than the individual. His Behavior Engineering Model groups the causes into six areas.</p>
<table class="tbl"><thead><tr><th></th><th>Information</th><th>Resources</th><th>Motivation</th></tr></thead><tbody>
<tr><th>Environment</th><td>Clear expectations, regular feedback</td><td>Tools, time, workable processes</td><td>Incentives and consequences</td></tr>
<tr><th>Individual</th><td>Knowledge and skills <em>(training fits here)</em></td><td>Capacity to do the work</td><td>Personal motives</td></tr>
</tbody></table>
<h3>Match the solution to the cause</h3>
<table class="tbl"><thead><tr><th>Situation</th><th>Likely solution</th></tr></thead><tbody>
<tr><td>They don't know how to do the task.</td><td>Training with practice and feedback</td></tr>
<tr><td>They know how but don't realize they're doing it wrong.</td><td>Regular, specific feedback</td></tr>
<tr><td>They forget steps in a long or infrequent procedure.</td><td>A job aid: checklist, visual guide or quick reference</td></tr>
<tr><td>The process is confusing or cumbersome.</td><td>Simplify the process, with input from the people who use it</td></tr>
<tr><td>Expectations are unclear or keep changing.</td><td>Clear standards and an explanation of why they matter</td></tr>
<tr><td>Doing it right is slower and nobody notices.</td><td>Align incentives and recognition with the desired behavior</td></tr>
</tbody></table>
<h3>Use a gap analysis</h3>
<p>A gap analysis compares current performance with desired performance and identifies the cause of the difference. Keep it current and organized, and bring it to every training request. You will build on this in Module 4, Needs Analysis Basics.</p>
<p>The goal is not to say no to training. The goal is to match the right solution to each issue. Often that is training plus something else, such as a job aid and manager feedback.</p>
<div class="ex-analogy"><h3>Think of it like… a car that won't start</h3><p>Before you call a driving instructor, you check the battery and the fuel. If the car is broken, more driving lessons won't help. Training only fixes a skill or knowledge gap. If the problem is the tools, the process or the incentives, look there first.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>Customer service:</strong> Agents are slow to resolve calls. Training is requested, but analysis shows the CRM takes 40 seconds to load each screen. The fix is the system, not a course.</li><li><strong>Retail:</strong> Staff know how to upsell, and could do it if their job depended on it, but there is no reward for it. Changing the incentive works better than another workshop.</li><li><strong>New hire:</strong> A new analyst can't build the monthly report because no one has shown them how. That's a true skill gap, and a short training plus a job aid solves it.</li></ul></div>`,
      visual: {
        title: "Is training the answer?",
        html: `<div class="v-flow">
<div class="v-node">Performance gap identified</div>
<div class="v-down" aria-hidden="true">&darr;</div>
<div class="v-node v-q">Could they do it if their job depended on it?</div>
<div class="v-split">
<div><div class="v-down" aria-hidden="true">No &darr;</div><div class="v-node v-accent">Knowledge or skill gap<br><small>Training may help</small></div></div>
<div><div class="v-down" aria-hidden="true">Yes &darr;</div><div class="v-node">Environment or motivation<br><small>Feedback, job aids, process, incentives</small></div></div>
</div></div>`
      },
      apply: {
        prompt: "Describe a performance problem you have seen at work. Apply the \"job depended on it\" question and Gilbert's six areas. What do you think the real cause was, and what solution would you recommend?",
        placeholder: "The problem was... Could they do it if their job depended on it? ... The likely cause was... I would recommend...", sample: "The problem: Warehouse staff kept skipping the final quality scan before shipping.\nCould they do it if their job depended on it? Yes. Everyone had been trained and could do the scan when asked.\nGilbert's areas: The scanner was at the far end of the line (tools), and staff were measured only on speed (incentives). Nobody was told about errors (information and feedback).\nLikely cause: the work environment, not a skill gap.\nI would recommend: move the scanner, add accuracy to the daily scoreboard, and share weekly error reports. No new training."
      },
      check: [
        {
          q: "Training can directly solve which kind of performance problem?",
          options: ["Unclear expectations", "Missing tools or resources", "A gap in knowledge or skill", "Poorly designed incentives"],
          answer: 2,
          explain: "Training addresses gaps in knowledge and skill. Expectations, resources and incentives are environmental causes that need other solutions."
        },
        {
          q: "Employees know the procedure but keep skipping steps in a long monthly process. What is the most efficient first solution?",
          options: ["A full-day refresher course", "A job aid such as a checklist", "Disciplinary action", "A new hiring profile"],
          answer: 1,
          explain: "People are not expected to memorize long or infrequent procedures. A job aid supports them at the moment of performance."
        },
        {
          q: "According to Gilbert's Behavior Engineering Model, where do most performance problems originate?",
          options: ["Individual capacity", "The work environment", "Lack of intelligence", "Training design"],
          answer: 1,
          explain: "Gilbert observed that most performance problems stem from the environment: information, resources and incentives."
        },
        {
          q: "A team member does a task incorrectly but is unaware of it. What is the most appropriate solution?",
          options: ["Feedback", "A new process", "More incentives", "Reassignment"],
          answer: 0,
          explain: "When someone can perform but does not realize they are doing it wrong, clear and regular feedback is the solution."
        },
        {
          q: "You ask, \"Could they do it correctly if their job depended on it?\" and the answer is yes. What does this suggest?",
          options: ["A training program is needed", "The cause is likely not a skill gap", "The employee should be replaced", "The task should be removed"],
          answer: 1,
          explain: "If they can do it, they have the skill. Look for causes such as feedback, resources, process or incentives."
        }
      ],
      takeaway: {
        title: "Training request intake questions",
        html: `<ol class="tk-list"><li>What exactly are people doing now, and what should they be doing?</li><li>How do you know? What does the data show?</li><li>Could they do it correctly if their job depended on it?</li><li>Do they get clear expectations and regular feedback?</li><li>Do they have the tools, time and process to do it right?</li><li>What happens when they do it right, and when they don't?</li></ol>`
      }
    }
  ],
  // Trainer's Field Guide entries for this module (shown on the Field Guide page).
  guide: [
    {
      "id": "five-elements",
      "title": "Five elements of effective training",
      "tags": [
        "fundamentals",
        "barriers",
        "session plan",
        "activities",
        "evaluation"
      ],
      "lessons": [
        "m1l1"
      ],
      "what": "Five habits that make trainers effective: know the fundamentals, anticipate barriers, plan the session, use practical activities, and evaluate and revise.",
      "when": "As a quick self-check when preparing any session.",
      "parts": "<ol><li>Know the fundamentals: align expectations with objectives; prepare the core content.</li><li>Anticipate barriers: plan responses to skepticism, pushback and experienced participants.</li><li>Create a session plan: resources, timings, route back on course.</li><li>Use engaging, practical activities: learners apply it during the session.</li><li>Evaluate and revise: check learning and improve next time.</li></ol>",
      "mistakes": [
        "Improvising the essentials.",
        "Treating delivery as the end of the job."
      ],
      "example": {
        "setting": "In person",
        "text": "Before a new-hire workshop, the trainer lists the three questions skeptical veterans usually ask and prepares answers and a role-play to prove the point."
      }
    },
    {
      "id": "delivery-types",
      "title": "Choosing a delivery type (and blending)",
      "tags": [
        "virtual",
        "e-learning",
        "blended",
        "classroom",
        "on the job",
        "format"
      ],
      "lessons": [
        "m1l2",
        "m5l3"
      ],
      "what": "Training can be delivered in a classroom, live online, self-paced e-learning, on the job, or as a blend. Pick the mix that fits the goal, the learners and the constraints.",
      "when": "When planning any program, especially for dispersed teams or tight schedules.",
      "parts": "<table><thead><tr><th>Format</th><th>Best for</th></tr></thead><tbody><tr><td>In-person classroom</td><td>Practice, role-play, relationships</td></tr><tr><td>Live virtual</td><td>Dispersed groups, short interactive sessions</td></tr><tr><td>Self-paced e-learning</td><td>Knowledge, flexible timing, consistency</td></tr><tr><td>On the job</td><td>Real tasks with coaching</td></tr><tr><td>Blended</td><td>Combining knowledge, practice and support over time</td></tr></tbody></table>",
      "mistakes": [
        "Choosing a format for cost alone.",
        "One long session when spaced, blended learning fits better."
      ],
      "example": {
        "setting": "Virtual",
        "text": "For a CRM rollout across three time zones: two short live demos, practice in a test system, and recorded how-to clips for go-live week."
      }
    },
    {
      "id": "trainer-competencies",
      "title": "Core competencies of effective trainers",
      "tags": [
        "competencies",
        "skills",
        "assess",
        "design",
        "facilitate",
        "transfer",
        "evaluate"
      ],
      "lessons": [
        "m1l3"
      ],
      "what": "Five learnable competencies: assessing performance needs, designing training, facilitating, supporting transfer, and evaluating effectiveness.",
      "when": "To plan your development or explain what a trainer does beyond the session.",
      "parts": "<ol><li>Assess performance needs: find the gap and set benchmarks.</li><li>Design: adapt content to learners and business goals.</li><li>Facilitate: get people practicing.</li><li>Support transfer: job aids, follow-up, manager involvement.</li><li>Evaluate: beyond smile sheets to behavior and results.</li></ol>",
      "mistakes": [
        "Focusing only on facilitation."
      ],
      "example": {
        "setting": "In person",
        "text": "A new trainer rates themselves 1 to 5 on each competency and picks transfer support as their 90-day focus."
      }
    },
    {
      "id": "training-or-performance",
      "title": "Training issue or performance issue?",
      "tags": [
        "performance",
        "gap",
        "cause",
        "diagnose",
        "needs",
        "complaints"
      ],
      "lessons": [
        "m1l4",
        "m4l2"
      ],
      "what": "Training fixes gaps in knowledge and skill. If people could do the task when their job depended on it, the cause is probably something else: process, tools, expectations, feedback or incentives.",
      "when": "Whenever someone asks for training to fix a problem.",
      "parts": "<ol><li>Define the problem: what are people doing versus what they should do?</li><li>Ask: could they do it if their job depended on it?</li><li>If no, it's a skill or knowledge gap: training can help.</li><li>If yes, look at process, tools, clarity, feedback, workload and rewards.</li><li>Many problems need both.</li></ol>",
      "mistakes": [
        "Agreeing to train before asking what's causing the problem.",
        "Blaming the newest people without evidence."
      ],
      "example": {
        "setting": "In person",
        "text": "Complaints rise 20%. Interviews show associates know the standard but the new till system is slow at peak times. The fix is staffing and a system change, plus a short refresher only for new hires."
      }
    }
  ],
  // Scenario practice (ungraded): answered after the lessons, before the module quiz.
  scenarios: [
    {
      "id": "m1s1",
      "setting": "In person",
      "title": "The refresher request",
      "situation": "Customer complaints at a retail location have risen 20% this quarter. The operations manager asks you to run a two-hour customer service refresher for all 25 associates, including the 8 new hires who started last month.",
      "question": "What should you do first?",
      "options": [
        {
          "t": "Agree and start building slides on service basics so the session is ready next week.",
          "fb": "Moving fast feels helpful, but you don't yet know whether a skill gap is causing the complaints. Training can't fix a broken process or a staffing problem."
        },
        {
          "t": "Ask what the complaints are about, when they started, and whether the associates know how to do the right thing but something is stopping them.",
          "fb": "Best choice. This separates a training issue (they can't do it) from a performance issue (they can, but systems, tools, workload or incentives get in the way). Only the first is solved by training.",
          "best": true
        },
        {
          "t": "Send everyone a short e-learning module instead, because it's cheaper than a live session.",
          "fb": "Changing the format doesn't answer the real question. If the cause isn't a skill gap, an e-learning module will fail just as a workshop would."
        },
        {
          "t": "Train only the 8 new hires, since they're most likely the cause.",
          "fb": "That's an assumption. Complaints could come from a new policy, a system change or understaffing that affects everyone. Find the cause first."
        }
      ],
      "lookup": [
        "m1l4",
        "m4l2"
      ]
    },
    {
      "id": "m1s2",
      "setting": "In person",
      "title": "Forty slides before lunch",
      "situation": "It's day one of new-hire orientation for 18 people. HR hands you a 40-slide policy deck and asks you to \"get through all of it\" before lunch. By slide 9, people are glancing at their phones.",
      "question": "What's the most effective way to handle the rest of the morning?",
      "options": [
        {
          "t": "Speed up so you can finish every slide before lunch.",
          "fb": "Covering material isn't the same as people learning it. Rushing through 30 more slides will leave little in anyone's memory."
        },
        {
          "t": "Pick the policies new hires need in their first week, teach those with a quick activity, and point to the handbook for the rest.",
          "fb": "Best choice. Separate need-to-know from nice-to-know. Teach the essentials actively and turn the reference material into a handbook or job aid people can look up later.",
          "best": true
        },
        {
          "t": "Tell the group to put their phones away and continue as planned.",
          "fb": "It treats the symptom, not the cause. Attention is dropping because the format is passive and overloaded."
        },
        {
          "t": "Skip the policies and spend the morning on team-building games.",
          "fb": "Engagement without purpose doesn't meet the goal. Some policies genuinely matter on day one, such as safety and timekeeping."
        }
      ],
      "lookup": [
        "m1l1",
        "m4l4",
        "m4l6"
      ]
    },
    {
      "id": "m1s3",
      "setting": "Virtual",
      "title": "Three time zones, one new system",
      "situation": "You need to train 30 remote employees across three time zones on a new CRM that goes live in three weeks. They each have different schedules, and the system has about a dozen everyday tasks.",
      "question": "Which delivery approach fits best?",
      "options": [
        {
          "t": "One four-hour live webinar that everyone must attend.",
          "fb": "A long single session is hard to schedule across time zones, and people forget most of it before go-live."
        },
        {
          "t": "Email the 80-page user manual and ask people to read it.",
          "fb": "Reading alone gives no practice and no support. Most people won't finish it, and fewer will remember it."
        },
        {
          "t": "A blend: short live demos at two times, hands-on practice in a test system, and short recorded how-to clips and job aids for later.",
          "fb": "Best choice. Blended delivery matches the need: live time for questions, practice for skill, and on-demand resources for the moment of need after go-live.",
          "best": true
        },
        {
          "t": "Train one super-user per region and let them teach everyone else informally.",
          "fb": "Super-users are a useful add-on for ongoing support, but on their own they create inconsistent training with no quality check."
        }
      ],
      "lookup": [
        "m1l2",
        "m5l3",
        "m4l4"
      ]
    },
    {
      "id": "m1s4",
      "setting": "Virtual",
      "title": "Mixed experience in the room",
      "situation": "Fifteen minutes into a virtual onboarding session, it's clear that some participants are transfers with years of experience in the role and others are brand new to the industry. The experienced group is getting bored; the new group is asking basic questions.",
      "question": "What's your best adjustment?",
      "options": [
        {
          "t": "Teach to the middle and hope it balances out.",
          "fb": "Teaching to the middle often loses both groups: too basic for one, too fast for the other."
        },
        {
          "t": "Run a quick poll on experience, then use breakouts: new hires work through a guided task, experienced staff tackle a harder case and later share tips.",
          "fb": "Best choice. You assess the learners, then adapt. Experienced participants become a resource instead of a distraction, and new hires get the support they need.",
          "best": true
        },
        {
          "t": "Ask the experienced people to leave and come back for the second half.",
          "fb": "That sends a poor message and wastes what they could contribute to the group."
        },
        {
          "t": "Stop taking questions so you can stay on schedule.",
          "fb": "This shuts down the people who need help the most and signals that questions aren't welcome."
        }
      ],
      "lookup": [
        "m1l1",
        "m2l2",
        "m7l1"
      ]
    }
  ],
  quiz: {
    draw: 10,
    pool: [
      {
        q: "Jordan is preparing a workshop and expects a senior engineer to challenge the content. Jordan prepares responses to likely objections. Which element of effective training is Jordan applying?",
        options: ["Evaluating and revising", "Managing barriers to learning", "Implementing practical activities", "Creating a session plan"],
        answer: 1,
        explain: "Anticipating pushback and preparing professional responses is managing barriers to learning."
      },
      {
        q: "A trainer runs out of time and skips the practice exercise in every session. Which element would most directly prevent this?",
        options: ["A session plan with time allocated to each segment", "More slides", "A longer lecture", "A post-session survey"],
        answer: 0,
        explain: "A session plan allocates time to each activity and keeps the session on course."
      },
      {
        q: "After three deliveries, a trainer reviews test scores and participant comments and redesigns one activity. Which element is this?",
        options: ["Knowing the fundamentals", "Managing barriers", "Evaluating and revising", "Engaging activities"],
        answer: 2,
        explain: "Using results and feedback to improve the course is the evaluate-and-revise element."
      },
      {
        q: "A global company must teach 4,000 employees in 20 countries a new data privacy policy within one month. Which format is most practical as the primary method?",
        options: ["In-person instructor-led sessions in each country", "eLearning", "One-to-one coaching", "Job shadowing"],
        answer: 1,
        explain: "eLearning reaches large, dispersed audiences consistently and quickly."
      },
      {
        q: "New supervisors need to learn policies (knowledge) and practice difficult conversations (skill). Which approach fits best?",
        options: ["Microlearning only", "eLearning only", "Blended learning: online policy content plus live practice", "A recorded lecture"],
        answer: 2,
        explain: "Blended learning lets knowledge be delivered online and saves live time for practice and feedback."
      },
      {
        q: "A high-performing analyst wants to grow into a team lead role. Which format is most personalized to this goal?",
        options: ["Coaching", "Microlearning", "A compliance eLearning course", "A large conference session"],
        answer: 0,
        explain: "Coaching is personalized and focuses on an individual's performance and growth."
      },
      {
        q: "A facilitator spends most of a live session reading slides aloud while participants listen. What is the main problem?",
        options: ["The session is too short", "It is one-way delivery instead of two-way dialogue", "The slides are too visual", "There are too many participants"],
        answer: 1,
        explain: "Modern instructor-led training should be a two-way dialogue with active participation, not one-way lecture."
      },
      {
        q: "Before building a course, a trainer compares current call-handling times with the target and sets a benchmark. Which competency is this?",
        options: ["Facilitating training", "Assessing performance needs", "Supporting transfer", "Designing the training"],
        answer: 1,
        explain: "Identifying the gap between current and desired performance and setting benchmarks is assessing performance needs."
      },
      {
        q: "A trainer gives participants a one-page reference card and schedules a 30-day check-in with their managers. Which competency is being applied?",
        options: ["Assessing performance needs", "Designing the training", "Supporting transfer of learning", "Facilitating training"],
        answer: 2,
        explain: "Job aids and manager follow-up help participants apply learning on the job, which is transfer support."
      },
      {
        q: "Which evaluation approach gives the strongest evidence that training improved job performance?",
        options: ["A satisfaction survey at the end of the session", "Counting attendance", "Comparing job performance before and after training", "Asking the trainer how it went"],
        answer: 2,
        explain: "Before-and-after comparisons of job performance go beyond satisfaction to show behavior change on the job."
      },
      {
        q: "Error rates on invoice entry rose after a software update. Staff entered invoices correctly before the update. What should you investigate first?",
        options: ["Whether staff need a basic data-entry course", "Whether the new software or process changed the task", "Whether staff are motivated", "Whether to replace the team"],
        answer: 1,
        explain: "Staff could do the task before, so look first at what changed in the environment: the tool and process."
      },
      {
        q: "Customer service reps know the correct greeting but skip it because they are measured only on call speed. What is the most likely cause?",
        options: ["A skill gap", "An incentive that rewards the wrong behavior", "Lack of capacity", "Missing information"],
        answer: 1,
        explain: "The measurement system rewards speed over the desired behavior. Training will not fix a misaligned incentive."
      },
      {
        q: "A manager asks for training because new hires make mistakes on a 40-step quarterly procedure. What would you recommend alongside any training?",
        options: ["Requiring them to memorize all 40 steps", "A detailed job aid for the procedure", "Removing the procedure", "Longer probation periods"],
        answer: 1,
        explain: "A job aid supports accuracy on long, infrequent procedures that people cannot be expected to memorize."
      },
      {
        q: "A team member could perform a task perfectly when observed but often does it incorrectly otherwise. They are unaware anything is wrong. What is the best first step?",
        options: ["Enroll them in a course", "Give specific, regular feedback", "Change the incentive plan", "Rewrite the procedure"],
        answer: 1,
        explain: "They have the skill but lack awareness. Specific feedback addresses that directly."
      },
      {
        q: "Why can saying yes to every training request damage a trainer's credibility?",
        options: ["Training is always too expensive", "Training that targets non-training causes fails, and leaders may conclude training does not work", "Managers prefer self-paced learning", "It leaves less time for evaluation"],
        answer: 1,
        explain: "When the cause is environmental, training will not fix it, and the failure is often blamed on training."
      }
    ]
  },
  assignment: {
    title: "Performance Gap Interview",
    minutes: 30,
    brief: `<p>Interview a manager, team lead or experienced colleague about one performance problem they want to solve. If you are not currently employed, use a past role or a volunteer setting.</p>
<p>Use the training request intake questions from Lesson 1.4, then write a short analysis (300 to 500 words) covering the points below.</p>`,
    steps: [
      "Describe the current performance and the desired performance in observable terms.",
      "Summarize the evidence: how the gap was noticed and any data available.",
      "Apply the \"job depended on it\" question and explain your answer.",
      "Identify the most likely causes using Gilbert's six areas.",
      "Recommend a solution or mix of solutions and explain whether training is part of it.",
      "Name one way you would measure whether the solution worked."
    ],
    rubric: [
      "Current and desired performance are described in observable, specific terms.",
      "The analysis cites at least one piece of evidence for the gap.",
      "The \"job depended on it\" question is applied and reasoned.",
      "Causes are linked to at least two of Gilbert's six areas.",
      "The recommendation matches the identified causes.",
      "A measure of success is named."
    ]
  }
});
