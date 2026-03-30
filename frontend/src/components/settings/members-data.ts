import { type WorkspaceRole } from "@/components/settings/role-labels";

export type AvatarTone =
  | "blue"
  | "violet"
  | "orange"
  | "pink"
  | "indigo"
  | "emerald"
  | "cyan"
  | "red";

export type MemberRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: WorkspaceRole;
  department: string;
  jobTitle: string;
  active: boolean;
  avatarTone: AvatarTone;
  avatarImageDataUrl: string | null;
};

export const membersStorageKey = "supplier-portal-settings-members-v2";

export const avatarToneClasses: Record<AvatarTone, string> = {
  blue: "bg-blue-500",
  violet: "bg-violet-500",
  orange: "bg-orange-500",
  pink: "bg-pink-500",
  indigo: "bg-indigo-500",
  emerald: "bg-emerald-500",
  cyan: "bg-cyan-600",
  red: "bg-rose-500",
};

const avatarToneSequence: AvatarTone[] = [
  "blue",
  "violet",
  "orange",
  "pink",
  "indigo",
  "emerald",
  "cyan",
  "red",
];

const roleDefaults: Record<WorkspaceRole, { department: string; jobTitle: string }> = {
  ADMIN: {
    department: "Administration",
    jobTitle: "Workspace Admin",
  },
  MAKER: {
    department: "Supplier Operations",
    jobTitle: "Workflow Contributor",
  },
  VIEWER: {
    department: "Stakeholder Review",
    jobTitle: "Workspace Viewer",
  },
};

const requiredMembersCsv = `
94|Suchit|Gupta|suchit.gupta@suppliercorp.com|ADMIN
`;

const demoMembersCsv = `
1|Liam|Carter|liam.carter1@supplycorp.com|ADMIN
2|Emma|Nguyen|emma.nguyen2@supplycorp.com|VIEWER
3|Noah|Patel|noah.patel3@supplycorp.com|MAKER
4|Olivia|Kim|olivia.kim4@supplycorp.com|VIEWER
5|William|Lopez|william.lopez5@supplycorp.com|ADMIN
6|Ava|Singh|ava.singh6@supplycorp.com|MAKER
7|James|Brown|james.brown7@supplycorp.com|VIEWER
8|Sophia|Garcia|sophia.garcia8@supplycorp.com|ADMIN
9|Benjamin|Wilson|benjamin.wilson9@supplycorp.com|MAKER
10|Isabella|Martinez|isabella.martinez10@supplycorp.com|VIEWER
11|Lucas|Anderson|lucas.anderson11@supplycorp.com|ADMIN
12|Mia|Thomas|mia.thomas12@supplycorp.com|MAKER
13|Henry|Taylor|henry.taylor13@supplycorp.com|VIEWER
14|Charlotte|Moore|charlotte.moore14@supplycorp.com|ADMIN
15|Alexander|Jackson|alexander.jackson15@supplycorp.com|MAKER
16|Amelia|White|amelia.white16@supplycorp.com|VIEWER
17|Daniel|Harris|daniel.harris17@supplycorp.com|ADMIN
18|Harper|Martin|harper.martin18@supplycorp.com|MAKER
19|Matthew|Thompson|matthew.thompson19@supplycorp.com|VIEWER
20|Evelyn|Garcia|evelyn.garcia20@supplycorp.com|ADMIN
21|Joseph|Clark|joseph.clark21@supplycorp.com|MAKER
22|Abigail|Rodriguez|abigail.rodriguez22@supplycorp.com|VIEWER
23|Samuel|Lewis|samuel.lewis23@supplycorp.com|ADMIN
24|Emily|Lee|emily.lee24@supplycorp.com|MAKER
25|David|Walker|david.walker25@supplycorp.com|VIEWER
26|Elizabeth|Hall|elizabeth.hall26@supplycorp.com|ADMIN
27|Carter|Allen|carter.allen27@supplycorp.com|MAKER
28|Sofia|Young|sofia.young28@supplycorp.com|VIEWER
29|Wyatt|King|wyatt.king29@supplycorp.com|ADMIN
30|Avery|Wright|avery.wright30@supplycorp.com|MAKER
31|John|Scott|john.scott31@supplycorp.com|VIEWER
32|Ella|Green|ella.green32@supplycorp.com|ADMIN
33|Luke|Baker|luke.baker33@supplycorp.com|MAKER
34|Scarlett|Adams|scarlett.adams34@supplycorp.com|VIEWER
35|Gabriel|Nelson|gabriel.nelson35@supplycorp.com|ADMIN
36|Chloe|Hill|chloe.hill36@supplycorp.com|MAKER
37|Julian|Ramirez|julian.ramirez37@supplycorp.com|VIEWER
38|Lily|Campbell|lily.campbell38@supplycorp.com|ADMIN
39|Owen|Mitchell|owen.mitchell39@supplycorp.com|MAKER
40|Grace|Roberts|grace.roberts40@supplycorp.com|VIEWER
41|Jack|Carter|jack.carter41@supplycorp.com|ADMIN
42|Aria|Phillips|aria.phillips42@supplycorp.com|MAKER
43|Levi|Evans|levi.evans43@supplycorp.com|VIEWER
44|Nora|Turner|nora.turner44@supplycorp.com|ADMIN
45|Isaac|Parker|isaac.parker45@supplycorp.com|MAKER
46|Hannah|Collins|hannah.collins46@supplycorp.com|VIEWER
47|Sebastian|Edwards|sebastian.edwards47@supplycorp.com|ADMIN
48|Zoe|Stewart|zoe.stewart48@supplycorp.com|MAKER
49|Christopher|Sanchez|christopher.sanchez49@supplycorp.com|VIEWER
50|Layla|Morris|layla.morris50@supplycorp.com|ADMIN
51|Andrew|Rogers|andrew.rogers51@supplycorp.com|MAKER
52|Ellie|Reed|ellie.reed52@supplycorp.com|VIEWER
53|Joshua|Cook|joshua.cook53@supplycorp.com|ADMIN
54|Victoria|Morgan|victoria.morgan54@supplycorp.com|MAKER
55|Nathan|Bell|nathan.bell55@supplycorp.com|VIEWER
56|Stella|Murphy|stella.murphy56@supplycorp.com|ADMIN
57|Aaron|Bailey|aaron.bailey57@supplycorp.com|MAKER
58|Lucy|Rivera|lucy.rivera58@supplycorp.com|VIEWER
59|Thomas|Cooper|thomas.cooper59@supplycorp.com|ADMIN
60|Natalie|Richardson|natalie.richardson60@supplycorp.com|MAKER
61|Charles|Cox|charles.cox61@supplycorp.com|VIEWER
62|Savannah|Howard|savannah.howard62@supplycorp.com|ADMIN
63|Caleb|Ward|caleb.ward63@supplycorp.com|MAKER
64|Brooklyn|Torres|brooklyn.torres64@supplycorp.com|VIEWER
65|Ryan|Peterson|ryan.peterson65@supplycorp.com|ADMIN
66|Penelope|Gray|penelope.gray66@supplycorp.com|MAKER
67|Christian|Ramirez|christian.ramirez67@supplycorp.com|VIEWER
68|Bella|James|bella.james68@supplycorp.com|ADMIN
69|Adrian|Watson|adrian.watson69@supplycorp.com|MAKER
70|Claire|Brooks|claire.brooks70@supplycorp.com|VIEWER
71|Jonathan|Kelly|jonathan.kelly71@supplycorp.com|ADMIN
72|Skylar|Sanders|skylar.sanders72@supplycorp.com|MAKER
73|Eli|Price|eli.price73@supplycorp.com|VIEWER
74|Audrey|Bennett|audrey.bennett74@supplycorp.com|ADMIN
75|Jeremiah|Wood|jeremiah.wood75@supplycorp.com|MAKER
76|Violet|Barnes|violet.barnes76@supplycorp.com|VIEWER
77|Connor|Ross|connor.ross77@supplycorp.com|ADMIN
78|Aurora|Henderson|aurora.henderson78@supplycorp.com|MAKER
79|Landon|Coleman|landon.coleman79@supplycorp.com|VIEWER
80|Hazel|Jenkins|hazel.jenkins80@supplycorp.com|ADMIN
81|Ezra|Perry|ezra.perry81@supplycorp.com|MAKER
82|Anna|Powell|anna.powell82@supplycorp.com|VIEWER
83|Hunter|Long|hunter.long83@supplycorp.com|ADMIN
84|Caroline|Patterson|caroline.patterson84@supplycorp.com|MAKER
85|Robert|Hughes|robert.hughes85@supplycorp.com|VIEWER
86|Genesis|Flores|genesis.flores86@supplycorp.com|ADMIN
87|Dominic|Washington|dominic.washington87@supplycorp.com|MAKER
88|Kennedy|Butler|kennedy.butler88@supplycorp.com|VIEWER
89|Jaxon|Simmons|jaxon.simmons89@supplycorp.com|ADMIN
90|Samantha|Foster|samantha.foster90@supplycorp.com|MAKER
91|Ian|Gonzales|ian.gonzales91@supplycorp.com|VIEWER
92|Maya|Bryant|maya.bryant92@supplycorp.com|ADMIN
93|Everett|Alexander|everett.alexander93@supplycorp.com|MAKER
`;

function createSeedMemberFromLine(line: string, index: number): MemberRecord {
  const [numericId, firstName, lastName, email, roleValue] = line.split("|") as [
    string,
    string,
    string,
    string,
    WorkspaceRole,
  ];
  const avatarTone = avatarToneSequence[index % avatarToneSequence.length];
  const roleMetadata = roleDefaults[roleValue];

  return {
    id: `member-${numericId}`,
    firstName,
    lastName,
    email,
    role: roleValue,
    department: roleMetadata.department,
    jobTitle: roleMetadata.jobTitle,
    active: true,
    avatarTone,
    avatarImageDataUrl: null,
  };
}

const requiredSeededMembers: MemberRecord[] = requiredMembersCsv
  .trim()
  .split("\n")
  .map((line, index) => createSeedMemberFromLine(line, index));

export const seededMembers: MemberRecord[] =
  `${requiredMembersCsv.trim()}\n${demoMembersCsv.trim()}`
    .trim()
    .split("\n")
    .map((line, index) => createSeedMemberFromLine(line, index));

function normalizeStoredMembers(nextMembers: MemberRecord[]) {
  const existingEmails = new Set(nextMembers.map((member) => member.email.toLowerCase()));
  const normalizedMembers = [...nextMembers];

  for (const member of requiredSeededMembers) {
    if (!existingEmails.has(member.email.toLowerCase())) {
      normalizedMembers.unshift(member);
    }
  }

  return normalizedMembers;
}

export function parseStoredMembers() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawMembers = window.localStorage.getItem(membersStorageKey);
    if (!rawMembers) {
      return null;
    }

    const parsedMembers = normalizeStoredMembers(JSON.parse(rawMembers) as MemberRecord[]);
    window.localStorage.setItem(membersStorageKey, JSON.stringify(parsedMembers));
    return parsedMembers;
  } catch {
    return null;
  }
}

export function persistMembers(nextMembers: MemberRecord[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    membersStorageKey,
    JSON.stringify(normalizeStoredMembers(nextMembers))
  );
}
