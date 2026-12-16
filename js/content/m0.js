/* Module 0: Welcome and orientation */
COURSE.addModule({
  id: "m0",
  number: 0,
  title: "Welcome and Orientation",
  minutes: 30,
  summary: "Meet the program, learn how it is graded and certified, see where trainers fit in the talent development profession, and set your personal learning goals.",
  objectives: [
    "Describe how the program is structured, graded and certified.",
    "Locate the trainer's role within the ATD Talent Development Capability Model.",
    "Rate your current skills and set three personal learning goals for the program."
  ],
  lessons: [
    {
      id: "m0l1",
      title: "Welcome",
      minutes: 5,
      hook: "Think of the best trainer you ever learned from. What did they do that others did not?",
      objectives: [
        "Explain the difference between sharing information and empowering someone to apply it.",
        "Identify who this program is designed for."
      ],
      media: {
        type: "video",
        src: "media/video/m0-l1-welcome.mp4",
        duration: "2:19",
        transcript: `<p>Hello everyone.</p>
<p>Every single day, we engage in the powerful act of sharing. We share our knowledge, our experiences, our insights with our coworkers, our friends, and our family. But there's a distinction, a crucial difference, between simply sharing information and truly empowering someone to apply that knowledge. Those who master this skill, those who can guide others towards practical application, they become the go-to resources, the trusted advisors, the individuals who truly make a difference.</p>
<p>Whether you're leading a team, conducting a formal training session, speaking publicly, or simply coaching an individual, you carry a significant responsibility. You're responsible for ensuring that the information you share doesn't just enter their ears and exit their minds. You're responsible for ensuring it resonates, that it engages, and ultimately, that it leads to tangible improvements in their performance.</p>
<p>That's precisely what we're here to explore. We're going to delve into the essential people development skills that will elevate your ability to empower others. We'll examine techniques and behaviors that transform training efforts into impactful results. And most importantly, we'll focus on how to equip individuals so they leave your sessions not just informed, but truly empowered to take action.</p>
<p>This isn't just for seasoned trainers. Whether you're new to training, a subject matter expert, or a leader seeking to enhance your team's potential, you'll find valuable insights here. Even if your role is simply coaching individuals, the principles we'll discuss will prove invaluable.</p>
<p>Stephen Covey spoke of "sharpening the saw," the continuous process of self-improvement. And that's exactly what this course is designed to do. It's about refining your facilitation skills, honing your ability to guide others towards success. Because those who learn from you deserve your best, your undivided attention, and your most effective instructional ability.</p>
<p>When people place their trust in you, when they sit before you, they expect you to succeed. Because they understand that your success is intrinsically linked to their own. If you share that mindset, if you believe in the power of empowering others, then you're in the right place.</p>
<p>We have much to cover, and I'm excited to embark on this journey with you. Let's begin.</p>`
      },
      read: `<p>Everyone shares knowledge every day. A trainer does something different: a trainer makes sure that what is shared turns into something people can <strong>do</strong>, back on the job, after the session ends.</p>
<p>That responsibility applies whether you lead a formal class, coach one person, run a team meeting or speak to a large audience. In each case, success is measured by what changes in the learner's performance, not by how much content was covered.</p>
<h3>Who this program is for</h3>
<ul>
<li><strong>New trainers</strong> moving into a facilitation or instructional role for the first time.</li>
<li><strong>Subject matter experts</strong> who are asked to teach what they know.</li>
<li><strong>Managers and leaders</strong> who develop their people through coaching and on-the-job training.</li>
<li><strong>Training managers</strong> who build and run training programs for an organization.</li>
<li><strong>Career changers</strong> exploring the talent development profession.</li>
</ul>
<p>The program is built on a simple idea from Stephen Covey: "sharpen the saw." Facilitation is a skill, and like any skill it improves with deliberate practice and feedback. You will practice throughout the program, and you will finish by designing and rehearsing a complete training segment that demonstrates what you can do.</p>
<div class="ex-analogy"><h3>Think of it like… a relay race</h3><p>Running fast is not the goal; handing the baton over cleanly is. A trainer can give a brilliant session, but if the learner drops the baton, nothing changes back on the job. Your real finish line is what people do after they leave the room.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>New trainer:</strong> A sales rep promoted to trainer used to measure success by how many slides they covered. Now they end each session by asking every participant to practice the new call opening once, and they check in a week later to see who's using it.</li><li><strong>Team leader:</strong> A supervisor who walks a new hire through the safety checklist doesn't stop at "Any questions?" They watch the new hire complete it alone before signing off.</li><li><strong>eLearning:</strong> A course designer replaces a 20-screen policy summary with three short scenarios that ask learners to make the decisions they'll actually face.</li></ul></div>`,
      visual: {
        title: "From sharing to empowering",
        html: `<div class="v-compare">
<div class="v-col"><h4>Sharing information</h4><ul><li>Content flows one way</li><li>Success = content covered</li><li>Learner leaves informed</li></ul></div>
<div class="v-arrow" aria-hidden="true">&rarr;</div>
<div class="v-col v-accent"><h4>Empowering performance</h4><ul><li>Learners practice and apply</li><li>Success = performance improves</li><li>Learner leaves able to act</li></ul></div>
</div>`
      },
      apply: {
        prompt: "Describe the best trainer, teacher or coach you have learned from. List two specific things they did that helped you apply what you learned.",
        placeholder: "The best trainer I learned from was... They...", sample: "The best trainer I learned from was my first shift supervisor at a distribution center.\n1. She never just told us the steps. She did the task once, then had each of us do it while she watched and corrected us on the spot.\n2. Before we left, she gave us a one-page checklist and came by our station the next morning to ask what had been hard.\nBecause of that, I used the scanner correctly from day one instead of guessing."
      },
      check: [
        {
          q: "According to the welcome, what separates an effective trainer from someone who simply shares information?",
          options: ["They cover more content in less time", "They empower people to apply the knowledge", "They have more years of industry experience", "They use more technology in their sessions"],
          answer: 1,
          explain: "The welcome draws the line between sharing information and empowering people to apply it. Application on the job is the goal."
        },
        {
          q: "Who is this program designed for?",
          options: ["Only experienced, full-time trainers", "Only instructional designers", "New trainers, subject matter experts, leaders and coaches", "Only HR managers"],
          answer: 2,
          explain: "The program serves anyone who develops others: new trainers, subject matter experts, leaders and coaches."
        },
        {
          q: "What does \"sharpening the saw\" mean in the context of this program?",
          options: ["Replacing old training materials", "Continuously improving your facilitation skills", "Shortening training sessions", "Testing learners more often"],
          answer: 1,
          explain: "Covey's phrase describes continuous self-improvement. Here it means deliberately refining your skill as a facilitator."
        }
      ],
      takeaway: {
        title: "Your commitment",
        html: `<p>Write one sentence that completes this statement and keep it visible while you work through the program:</p><p class="tk-quote">"When people leave my sessions, I want them to be able to..."</p>`
      }
    },
    {
      id: "m0l2",
      title: "How This Program Works",
      minutes: 8,
      hook: "What would make a certificate on a resume believable to a hiring manager?",
      objectives: [
        "Describe the structure of the Core Certification Path.",
        "Explain how grades are calculated and what certification requires."
      ],
      media: {
        type: "video",
        src: "media/video/m0-l2-how-it-works.mp4",
        duration: "1:52",
        script: `Welcome to the program. Before we start, let's look at how it works, so you always know where you are and what comes next.

The Core Certification Path has nine modules. Module zero is this orientation. Modules one through eight cover the foundations of training, how adults learn, motivation and inclusive design, designing training, the learning environment, facilitation and communication, engaging and managing participants, and finally assessment, evaluation and transfer.

Every lesson follows the same pattern. It opens with a question to get you thinking, states what you will be able to do, and then presents a short video. Next comes a reading section with the same content in text form, an activity where you apply the idea to your own work, and a short knowledge check. Knowledge checks are practice. They don't count toward your grade, and you can retake them as often as you like.

At the end of each module, you'll take a graded quiz and complete a practical assignment. Quizzes require eighty percent to pass, and you have three attempts. Your best score counts.

After Module eight, you'll complete a capstone. You'll turn part of the session plan you build during the program into a complete, ready-to-deliver fifteen-minute training segment, and rehearse it. Then you'll take the certification exam.

Your final grade combines four parts. Module quizzes count for thirty percent. Assignments count for ten percent. The capstone counts for twenty percent, and the certification exam counts for forty percent. To earn your certificate, you need an overall grade of at least eighty percent, a passing capstone, and at least eighty percent on the exam.

When you're certified, you'll receive a unique certification ID. Your certificate is valid for two years. To renew it, you'll use your ID to access continuing education courses and a recertification exam.

That's the map. Let's get started.`
      },
      read: `<p>The program is designed so that every learner earns the same certificate by meeting the same standard. Here is how it is built.</p>
<h3>The Core Certification Path</h3>
<ol>
<li><strong>Module 0:</strong> Welcome and Orientation</li>
<li><strong>Module 1:</strong> Foundations of Effective Training</li>
<li><strong>Module 2:</strong> How Adults Learn</li>
<li><strong>Module 3:</strong> Motivation, Barriers and Inclusive Design</li>
<li><strong>Module 4:</strong> Designing Your Training</li>
<li><strong>Module 5:</strong> The Learning Environment</li>
<li><strong>Module 6:</strong> Facilitation and Communication</li>
<li><strong>Module 7:</strong> Engaging and Managing Participants</li>
<li><strong>Module 8:</strong> Assessment, Evaluation and Transfer</li>
</ol>
<p>The path ends with a <strong>capstone practicum</strong> and the <strong>certification exam</strong>. Optional specialization tracks for leaders and coaches, training managers and career changers are available after certification.</p>
<h3>Inside every lesson</h3>
<p>Each lesson follows the same seven steps: a hook, objectives, a short video, a reading section, an activity to apply the idea, a knowledge check and a take-it-to-work tool. Knowledge checks are ungraded practice with unlimited attempts.</p>
<h3>How you are graded</h3>
<table class="tbl"><thead><tr><th>Component</th><th>Weight</th><th>Passing rule</th></tr></thead><tbody>
<tr><td>Module quizzes</td><td>30%</td><td>80%, 3 attempts, best score counts</td></tr>
<tr><td>Module assignments</td><td>10%</td><td>Every rubric criterion met</td></tr>
<tr><td>Capstone practicum</td><td>20%</td><td>Rubric score of 3 of 4 or higher on every criterion</td></tr>
<tr><td>Certification exam</td><td>40%</td><td>80%, 2 retakes, 1 hour between attempts. If all three attempts are used, pass every module quiz again to unlock a new set.</td></tr>
</tbody></table>
<h3>Earning and keeping your certificate</h3>
<ul>
<li>Complete every module, with an overall grade of 80% or higher.</li>
<li>Pass the capstone and score 80% or higher on the certification exam.</li>
<li>Receive a unique <strong>certification ID</strong>, recorded in the program's certification log.</li>
<li>Renew every <strong>2 years</strong> by completing continuing education and a recertification exam, using your certification ID.</li>
</ul>
<div class="ex-analogy"><h3>Think of it like… a fitness program</h3><p>A gym membership gives you access; a training program gives you a plan, reps and check-ins. This program works the same way: each lesson follows the same steps so you build the skill a little at a time, and the certificate confirms you can do it, not just that you showed up.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>Busy manager:</strong> Completes one lesson on Monday and Thursday mornings, uses the Apply prompt on a real meeting that week, and finishes a module every two weeks.</li><li><strong>Career changer:</strong> Uses the knowledge checks to spot weak areas, then rewatches only those videos before the exam instead of starting over.</li><li><strong>Training team:</strong> Five new facilitators take the same module in the same week and compare their Apply answers in a 30-minute team huddle.</li></ul></div>`,
      visual: {
        title: "Your path to certification",
        html: `<ol class="v-path">
<li><span>Orientation</span></li>
<li><span>Modules 1 to 8</span><small>lessons, quizzes, assignments</small></li>
<li><span>Capstone</span><small>design and rehearse a 15-minute segment</small></li>
<li><span>Certification exam</span><small>80% to pass</small></li>
<li class="v-accent"><span>Certified</span><small>valid 2 years</small></li>
</ol>`
      },
      apply: {
        prompt: "Look at your calendar. When will you work on this program each week, and how much time will you set aside? The program takes about 25 hours in total. At 3 to 4 hours a week, most people finish in 6 to 8 weeks.",
        placeholder: "I will study on... for... hours, and I plan to finish by...", sample: "I will study on Tuesday and Thursday mornings from 7:00 to 8:30 before my team logs on, plus one hour on Saturday. That's about 4 hours a week.\nAt that pace I'll finish the core path in about 7 weeks, by February 6. I've blocked the time on my calendar as \"Training: do not book\" and told my manager, so meetings don't creep in. If I miss a session, I'll make it up on Sunday."
      },
      check: [
        {
          q: "Which component carries the most weight in your final grade?",
          options: ["Module quizzes", "Assignments", "Capstone practicum", "Certification exam"],
          answer: 3,
          explain: "The certification exam is 40% of the final grade, followed by quizzes at 30%, the capstone at 20% and assignments at 10%."
        },
        {
          q: "You score 72% on your first attempt at a module quiz. What happens?",
          options: ["You fail the module", "You may retake it; your best score counts", "You must restart the module", "The score is averaged with later attempts"],
          answer: 1,
          explain: "Each quiz allows three attempts and keeps your highest score. You need 80% to pass."
        },
        {
          q: "How long is the certificate valid before renewal?",
          options: ["1 year", "2 years", "3 years", "It never expires"],
          answer: 1,
          explain: "Certificates are valid for two years. Renewal uses your certification ID to access continuing education and a recertification exam."
        }
      ],
      takeaway: {
        title: "Certification checklist",
        html: `<ul class="tk-list"><li>All 9 modules complete</li><li>Overall grade of 80% or higher</li><li>Capstone passed</li><li>Certification exam 80% or higher</li></ul>`
      }
    },
    {
      id: "m0l3",
      title: "The Trainer's Role in Talent Development",
      minutes: 10,
      hook: "Is a trainer someone who presents content, or something more?",
      objectives: [
        "Name the three domains of the ATD Talent Development Capability Model.",
        "Identify the capabilities most central to a trainer's role."
      ],
      media: {
        type: "video",
        src: "media/video/m0-l3-trainer-role.mp4",
        duration: "1:50",
        script: `Training is part of a larger profession called talent development. Talent development is the work of helping people and organizations build the knowledge and skills they need to perform and grow.

The Association for Talent Development, known as ATD, is the largest professional association in this field. ATD publishes the Talent Development Capability Model, a framework that describes what talent development professionals need to know and be able to do. It's the standard this program is aligned with.

The model has twenty-three capabilities, organized in three domains.

The first domain is Building Personal Capability. These are the foundational skills every professional needs, such as communication, emotional intelligence, collaboration, cultural awareness and inclusion, project management, ethical behavior, and lifelong learning.

The second domain is Developing Professional Capability. This is the heart of a trainer's work. It includes learning sciences, which is how people learn. It includes instructional design, training delivery and facilitation, technology application, knowledge management, career and leadership development, coaching, and evaluating impact.

The third domain is Impacting Organizational Capability. These capabilities connect learning to business results. They include business insight, consulting and business partnering, organization development, talent strategy, performance improvement, change management, data and analytics, and future readiness.

As a trainer, you'll spend most of your time in the second domain, supported by the personal capabilities of the first. As your career grows, the third domain becomes more important, because it's where training earns its place in the organization's strategy.

Throughout this program, each module tells you which capabilities it builds, so you can see your progress against the profession's standard.`
      },
      read: `<p>Training is one part of a broader profession called <strong>talent development</strong>: helping people and organizations build the knowledge and skills they need to perform and grow.</p>
<p>The <a href="https://www.td.org/capability-model/about" target="_blank" rel="noopener">Association for Talent Development (ATD)</a> publishes the <strong>Talent Development Capability Model</strong>, which describes what professionals in the field need to know and do. It contains 23 capabilities in three domains. This program is aligned with that model.</p>
<h3>Building Personal Capability</h3>
<p>Communication; Emotional Intelligence and Decision Making; Collaboration and Leadership; Cultural Awareness and Inclusion; Project Management; Compliance and Ethical Behavior; Lifelong Learning.</p>
<h3>Developing Professional Capability</h3>
<p>Learning Sciences; Instructional Design; Training Delivery and Facilitation; Technology Application; Knowledge Management; Career and Leadership Development; Coaching; Evaluating Impact.</p>
<h3>Impacting Organizational Capability</h3>
<p>Business Insight; Consulting and Business Partnering; Organization Development and Culture; Talent Strategy and Management; Performance Improvement; Change Management; Data and Analytics; Future Readiness.</p>
<h3>Where trainers spend their time</h3>
<p>Most of a trainer's daily work sits in the <strong>Developing Professional Capability</strong> domain, especially Learning Sciences, Instructional Design, Training Delivery and Facilitation, and Evaluating Impact. The personal capabilities make that work possible. The organizational capabilities grow in importance as you move toward program and leadership roles.</p>
<p class="note">Corporate Trainer Certification is offered by the Academy for Training and Development, an independent organization. The program is aligned with the ATD Talent Development Capability Model, but the Academy is not affiliated with, certified, accredited or endorsed by the Association for Talent Development.</p>
<div class="ex-analogy"><h3>Think of it like… a hospital team</h3><p>A surgeon gets the attention, but the patient only recovers because nurses, therapists and pharmacists all do their part. Talent development works the same way. Delivering training is one role on a bigger team that also designs, coaches, measures and manages knowledge.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>Facilitator:</strong> A trainer who only delivered workshops starts asking managers for performance data before each session. That's the Evaluating Impact capability in action.</li><li><strong>Leader:</strong> A department head coaches two high-potential employees each month and builds a shared folder of how-to guides. That covers Coaching and Knowledge Management, without a job title in training.</li><li><strong>Training manager:</strong> Uses the capability model to spot that the team is strong in delivery but weak in technology, and plans development for the year around it.</li></ul></div>`,
      visual: {
        title: "Three domains, 23 capabilities",
        html: `<div class="v-domains">
<div class="v-dom"><h4>Building Personal Capability</h4><p>7 capabilities</p><small>The foundation for every professional</small></div>
<div class="v-dom v-accent"><h4>Developing Professional Capability</h4><p>8 capabilities</p><small>The core of a trainer's work</small></div>
<div class="v-dom"><h4>Impacting Organizational Capability</h4><p>8 capabilities</p><small>Connecting learning to business results</small></div>
</div>`
      },
      apply: {
        prompt: "Pick two capabilities from the model that you feel strongest in today and one you most want to develop. Give one example from your experience for each strength.",
        placeholder: "Strongest: ... because... Want to develop: ...", sample: "Strongest: Communication. I run our weekly team huddles and people tell me my updates are clear and short.\nStrongest: Collaboration and Leadership. Last quarter I brought IT and customer service together to fix a recurring ticket backlog.\nWant to develop: Evaluating Impact. When I run training now, I only check whether people liked it. I want to learn how to show whether it actually changed performance."
      },
      check: [
        {
          q: "Which domain of the ATD Capability Model contains Training Delivery and Facilitation?",
          options: ["Building Personal Capability", "Developing Professional Capability", "Impacting Organizational Capability", "Leading Strategic Capability"],
          answer: 1,
          explain: "Training Delivery and Facilitation sits in Developing Professional Capability, alongside Learning Sciences, Instructional Design and Evaluating Impact."
        },
        {
          q: "How many capabilities does the ATD Talent Development Capability Model contain?",
          options: ["9", "15", "23", "30"],
          answer: 2,
          explain: "The model has 23 capabilities organized into three domains."
        },
        {
          q: "A trainer is asked to show how a sales program affected revenue. Which domain does this work belong to most directly?",
          options: ["Building Personal Capability", "Developing Professional Capability", "Impacting Organizational Capability", "None of the domains"],
          answer: 2,
          explain: "Linking learning to business results draws on Business Insight and Data and Analytics, both in Impacting Organizational Capability."
        }
      ],
      takeaway: {
        title: "Capability snapshot",
        html: `<p>Bookmark the <a href="https://www.td.org/capability-model/about" target="_blank" rel="noopener">ATD Capability Model page</a>. ATD offers a free self-assessment there that you can retake as you progress.</p>`
      }
    },
    {
      id: "m0l4",
      title: "Self-Assessment and Learning Goals",
      minutes: 7,
      type: "selfassess",
      hook: "Where are you starting from, and where do you want to be at the end?",
      objectives: [
        "Rate your current confidence in ten core trainer skills.",
        "Write three specific learning goals for this program."
      ],
      media: {
        type: "video",
        src: "media/video/m0-l4-self-assessment.mp4",
        duration: "0:41",
        script: `Adults learn best when they know why they're learning and what they want to get out of it. So before we begin, take a few minutes to look honestly at where you're starting from.

On this page, you'll rate your confidence in ten core trainer skills, from one, which means not yet confident, to five, which means very confident. There are no right or wrong answers, and no one grades this. It's for you.

Then you'll write three learning goals. Make them specific. Instead of "get better at presenting," try something like "open every session with a hook and clear objectives."

You'll come back to this page at the end of the program, during your capstone reflection, and compare where you started with where you've arrived.`
      },
      read: `<p>Adults engage most when they know why they are learning and what they want to gain. Rate your confidence in each skill below from 1 (not yet confident) to 5 (very confident), then write three specific learning goals.</p>
<p>Your answers are saved with your progress. You will revisit them in your capstone reflection at the end of the program.</p>
<div class="ex-analogy"><h3>Think of it like… a map app</h3><p>A map can't give you directions until it knows two things: where you are and where you want to go. Your self-assessment is the "you are here" pin, and your learning goals are the destination. Without both, you're just driving.</p></div>
<div class="ex-real"><h3>In the real world</h3><ul><li><strong>New trainer:</strong> Rates themselves a 2 on managing difficult participants and sets a goal: "By the end of Module 7, I'll have a plan for my three toughest participant types."</li><li><strong>Coach:</strong> Rates themselves a 4 on feedback but a 1 on measuring impact, so they plan extra time for Module 8.</li><li><strong>Manager:</strong> Shares their three goals with their own manager, who agrees to check in on progress once a month.</li></ul></div>`,
      selfassess: [
        "Writing clear, measurable learning objectives",
        "Planning a training session from start to finish",
        "Applying adult learning principles in my design",
        "Opening a session in a way that engages people",
        "Asking questions that check understanding",
        "Managing difficult or disruptive participants",
        "Giving specific, constructive feedback",
        "Facilitating virtual or hybrid sessions",
        "Measuring whether training changed performance",
        "Coaching an individual to improve performance"
      ],
      check: [],
      takeaway: {
        title: "Goal-writing tip",
        html: `<p>A strong learning goal names a behavior you can observe: "By the end of Module 6, I will open every session with a hook, the objectives and ground rules."</p>`
      }
    }
  ],
  // Trainer's Field Guide entries for this module (shown on the Field Guide page).
  guide: [
    {
      "id": "trainer-role",
      "title": "The trainer's role in talent development",
      "tags": [
        "role",
        "career",
        "talent development",
        "atd"
      ],
      "lessons": [
        "m0l3"
      ],
      "what": "A trainer helps people build the knowledge, skills and confidence to perform, and connects that learning to business results. The role now reaches beyond the classroom into design, coaching and supporting performance on the job.",
      "when": "Use it to explain your value to managers, and to plan your own development.",
      "parts": "<ul><li><strong>Before:</strong> find the performance need and design for it.</li><li><strong>During:</strong> facilitate practice, not just presentation.</li><li><strong>After:</strong> support transfer, coach and evaluate results.</li></ul>",
      "mistakes": [
        "Seeing the job as \"delivering slides.\"",
        "Measuring success only by attendance or satisfaction scores."
      ],
      "example": {
        "setting": "In person",
        "text": "Instead of just running onboarding, a trainer meets new hires' managers to agree what \"ready\" looks like after 30 days and checks in at day 30."
      }
    }
  ],
});
