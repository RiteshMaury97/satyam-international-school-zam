import Image from "next/image";
import Link from "next/link";
import { getMediaUrl } from "@/lib/media-url";
import {
  BookOpen,
  GraduationCap,
  Handshake,
  Medal,
  Plant,
  Rocket,
  ShieldCheck,
  Target,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import type { LeadershipProfile } from "@/lib/leadership-profiles";
import type { PageBlock } from "@/lib/page-content";

function pageMessage(blocks: PageBlock[] | undefined): string[] {
  if (!blocks) return [];
  const messageHeading = blocks.findIndex(
    (block) =>
      block.type === "heading" && block.text.toLowerCase().includes("message"),
  );
  const remaining =
    messageHeading >= 0 ? blocks.slice(messageHeading + 1) : blocks;
  const nextHeading = remaining.findIndex((block) => block.type === "heading");
  const messageBlocks =
    nextHeading < 0 ? remaining : remaining.slice(0, nextHeading);
  return messageBlocks
    .filter((block) => block.type === "paragraph" || block.type === "richText")
    .map((block) => block.text.trim())
    .filter((text) => text.length > 0 && !/^\{\{.*\}\}$/.test(text));
}

const messageFallback = [
  "It gives me great pleasure to welcome you to Satyam International School, Zamania. We are committed to providing quality education that empowers young minds with knowledge, values, character and confidence to face the challenges of a changing world.",
  "Education is not only about academic success, but also about the holistic development of every child. We aim to create a safe, inclusive and nurturing environment where students can explore their talents, build strong values and grow into responsible, compassionate citizens.",
  "With the support of our faculty and the trust of parents, we continue to work towards excellence in all areas of school life.",
  "I warmly invite you to be part of the Satyam International School family and join us in this journey of learning and growth.",
];

const principalMessageFallback = [
  "It is a privilege to serve as Principal of Satyam International School, Zamania. Our school is a nurturing place where curiosity is encouraged, talents are discovered and values are practised every day.",
  "We are committed to balanced education that supports academic learning, character, creativity, leadership and social responsibility. We believe in recognising the potential of every child and helping each student grow with confidence and compassion.",
  "I am grateful to our teachers, supportive parents and enthusiastic students who together make our school a vibrant learning community.",
  "Let us continue working together to shape a bright and value-driven future for our children.",
];

const founderMessageFallback = [
  "Satyam International School remembers its founder, Late Swami Nath Kushawaha, and the beginnings of the school community.",
  "The school community continues to build on its founding spirit by supporting students as they learn, grow and contribute to society.",
];

const vicePrincipalMessageFallback = [
  "The Vice Principal supports teaching, learning and the day-to-day work of the school.",
  "A consistent and encouraging school environment helps students focus on learning and take pride in their progress.",
];

const coordinatorMessageFallback = [
  "The Co-ordinator helps connect school programmes and activities with the everyday experience of students and staff.",
  "Through cooperation and clear communication, school activities can support students' learning and participation.",
];

const counselorMessageFallback = [
  "The school counselor supports student wellbeing and helps create a caring, encouraging learning environment.",
  "Every student deserves to feel heard and supported. Students are encouraged to speak up, care for one another and ask for help whenever they need it.",
];

const activityInchargeMessageFallback = [
  "School activities give students the opportunity to discover their interests, share their talents and learn beyond the classroom. Every student should feel welcome to take part and try something new.",
  "Working with teachers and students, I aim to make school programmes engaging, inclusive and well organised. Through participation, teamwork and creativity, students build confidence and lasting memories.",
];

const focusAreas = [
  { label: "Quality Education", Icon: GraduationCap },
  { label: "Character Building", Icon: UsersThree },
  { label: "Holistic Development", Icon: Plant },
  { label: "Safe & Nurturing Environment", Icon: ShieldCheck },
  { label: "Excellence in Learning", Icon: Medal },
  { label: "Strong Parent Partnership", Icon: Handshake },
];

const principalFocusAreas = [
  { label: "Academic Excellence", Icon: BookOpen },
  { label: "Overall Development", Icon: Plant },
  { label: "Value Education", Icon: UsersThree },
  { label: "Co-curricular Activities", Icon: Rocket },
  { label: "Student Achievement", Icon: Medal },
  { label: "Safe & Supportive Environment", Icon: ShieldCheck },
];

const founderFocusAreas = [
  { label: "Quality Education", Icon: GraduationCap },
  { label: "Equal Opportunities", Icon: UsersThree },
  { label: "Moral & Cultural Values", Icon: Plant },
  { label: "Holistic Development", Icon: Rocket },
  { label: "Service to Society", Icon: Handshake },
  { label: "A Stronger Tomorrow", Icon: ShieldCheck },
];

const vicePrincipalFocusAreas = [
  { label: "Academic Support", Icon: GraduationCap },
  { label: "Student Discipline", Icon: ShieldCheck },
  { label: "Holistic Development", Icon: Plant },
  { label: "Co-curricular Engagement", Icon: Rocket },
  { label: "Parent–School Collaboration", Icon: Handshake },
  { label: "Safe & Inclusive Campus", Icon: UsersThree },
];

const coordinatorFocusAreas = [
  { label: "Academic Coordination", Icon: GraduationCap },
  { label: "Student Support", Icon: UsersThree },
  { label: "Activity Management", Icon: Plant },
  { label: "Event Coordination", Icon: Medal },
  { label: "Teacher–Parent Collaboration", Icon: Handshake },
  { label: "Student Wellbeing", Icon: ShieldCheck },
];

const counselorFocusAreas = [
  { label: "Academic Guidance", Icon: GraduationCap },
  { label: "Emotional Wellbeing", Icon: Plant },
  { label: "Social Skills", Icon: UsersThree },
  { label: "Confidence Building", Icon: Medal },
  { label: "Personal Growth", Icon: Target },
  { label: "Safe & Supportive Environment", Icon: ShieldCheck },
];

const activityInchargeFocusAreas = [
  { label: "Student Participation", Icon: UsersThree },
  { label: "Creative Expression", Icon: Plant },
  { label: "Teamwork", Icon: Handshake },
  { label: "Confidence Building", Icon: Medal },
  { label: "Cultural Activities", Icon: Rocket },
  { label: "Joyful Learning", Icon: GraduationCap },
];

const counselorSupport = [
  {
    title: "A Listening Space",
    description:
      "A supportive place for students to share concerns and ask for guidance.",
    Icon: BookOpen,
    color: "bg-[#fff0e5] text-[#e36005]",
  },
  {
    title: "Positive Relationships",
    description:
      "Encouraging empathy, communication and respect within the school community.",
    Icon: UsersThree,
    color: "bg-[#edf5ff] text-[#3477c8]",
  },
  {
    title: "Family Partnership",
    description:
      "Working together with families and staff to support each student's wellbeing.",
    Icon: Handshake,
    color: "bg-[#eff8eb] text-[#438b37]",
  },
  {
    title: "Wellbeing & Growth",
    description:
      "Helping students build confidence, resilience and healthy learning habits.",
    Icon: Plant,
    color: "bg-[#fff0f2] text-[#c34a85]",
  },
];

export function LeadershipMessagePage({
  profile,
  blocks,
  variant = "managing-director",
  portraitPublicId,
}: {
  profile: LeadershipProfile;
  blocks?: PageBlock[];
  variant?:
    | "managing-director"
    | "principal"
    | "founder"
    | "vice-principal"
    | "coordinator"
    | "counselor"
    | "activity-incharge";
  portraitPublicId?: string;
}) {
  const paragraphs = pageMessage(blocks);
  const isPrincipal = variant === "principal";
  const isFounder = variant === "founder";
  const isVicePrincipal = variant === "vice-principal";
  const isCoordinator = variant === "coordinator";
  const isCounselor = variant === "counselor";
  const isActivityIncharge = variant === "activity-incharge";
  const message =
    paragraphs.length > 0
      ? paragraphs
      : isFounder
        ? founderMessageFallback
        : isCounselor
          ? counselorMessageFallback
          : isActivityIncharge
            ? activityInchargeMessageFallback
            : isCoordinator
              ? coordinatorMessageFallback
              : isVicePrincipal
                ? vicePrincipalMessageFallback
                : isPrincipal
                  ? principalMessageFallback
                  : messageFallback;
  const keyFocus = isFounder
    ? founderFocusAreas
    : isCounselor
      ? counselorFocusAreas
      : isActivityIncharge
        ? activityInchargeFocusAreas
        : isCoordinator
          ? coordinatorFocusAreas
          : isVicePrincipal
            ? vicePrincipalFocusAreas
            : isPrincipal
              ? principalFocusAreas
              : focusAreas;
  const messageTitle = isFounder
    ? "Remembering Our Founder"
    : isCounselor
      ? "Message from the School Counselor"
      : isActivityIncharge
        ? "Message from the Activity Incharge"
        : isCoordinator
          ? "Message from the Co-ordinator"
          : isVicePrincipal
            ? "Message from the Vice Principal"
            : isPrincipal
              ? "Message from the Principal"
              : "Message from the Managing Director";
  const pulloutTitle = isFounder
    ? "Founding Values"
    : isCounselor
      ? "Counseling Support"
      : isActivityIncharge
        ? "Activities & Participation"
        : isCoordinator
          ? "Our Focus Areas"
          : isVicePrincipal
            ? "Our Key Focus Areas"
            : isPrincipal
              ? "Our Academic Belief"
              : "Our Goal";
  const pulloutText = isFounder
    ? "Quality education, strong values and opportunity for every learner continue to guide our school community."
    : isVicePrincipal
      ? "Academic support, consistent guidance and a safe, encouraging environment help students take part and progress."
      : isActivityIncharge
        ? "Well-planned activities help every student participate, express creativity and grow in confidence."
        : isCoordinator
          ? "Good coordination and communication help school activities run smoothly and keep students supported."
          : isCounselor
            ? "A caring, inclusive environment helps students feel heard, supported and ready to grow."
            : isPrincipal
              ? "We believe every child can grow through learning, good character and a sense of responsibility."
              : "We aim to help students grow into thoughtful people who contribute positively to society.";
  const deskLabel = isFounder
    ? "Founder’s Desk"
    : isCounselor
      ? "Counselor’s Desk"
      : isActivityIncharge
        ? "Activity Incharge"
        : isCoordinator
          ? "Coordinator’s Desk"
          : isVicePrincipal
            ? "Vice Principal’s Desk"
            : isPrincipal
              ? "Principal’s Desk"
              : "Managing Director";
  const headingStart = isFounder
    ? "Founder’s"
    : isCounselor
      ? "Counselor’s"
      : isActivityIncharge
        ? "Activity"
        : isCoordinator
          ? "Coordinator’s"
          : isVicePrincipal
            ? "Vice Principal’s"
            : isPrincipal
              ? "Principal’s"
              : "Managing";
  const headingEnd = isActivityIncharge
    ? "Incharge’s Desk"
    : isFounder ||
        isCounselor ||
        isCoordinator ||
        isVicePrincipal ||
        isPrincipal
      ? "Desk"
      : "Director’s Desk";

  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[185px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
        <Image
          src="/img/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School building"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
        />
        <div
          aria-hidden="true"
          className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">›</span>
            <Link href="/about/about-school" className="hover:text-white">
              About Us
            </Link>
            <span className="mx-2">›</span>
            <span aria-current="page" className="text-white">
              {deskLabel}
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {headingStart} <span className="text-[#ff921f]">{headingEnd}</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            {isFounder
              ? "Remembering our founder and the school's founding vision"
              : isCounselor
                ? "A message from the School Counselor"
                : isActivityIncharge
                  ? "Encouraging participation and growth beyond the classroom"
                  : `A message from the ${isCoordinator ? "Coordinator" : isVicePrincipal ? "Vice Principal" : isPrincipal ? "Principal" : "Managing Director"}`}
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <section
          aria-labelledby="director-message-heading"
          className="grid gap-5 rounded-3xl border border-[#f3d8ca] bg-white/80 p-4 shadow-[0_16px_45px_-34px_rgba(227,96,5,.5)] sm:p-6 lg:grid-cols-[.82fr_1.65fr_.48fr] lg:gap-6 lg:p-7"
        >
          <aside className="rounded-3xl border border-[#fae4d8] bg-gradient-to-br from-[#fff6f0] to-white p-3 text-center sm:p-5">
            <div className="relative mx-auto aspect-[.86] w-full max-w-[370px] rounded-[2rem] bg-[#f47712] p-1.5">
              <div className="relative h-full w-full overflow-hidden rounded-[1.7rem] border-4 border-white shadow-lg">
                {profile.photo ? (
                  <Image
                    src={profile.photo}
                    alt={profile.name}
                    fill
                    sizes="(max-width: 1023px) 80vw, 370px"
                    style={{
                      objectPosition: profile.photoPosition || "50% 25%",
                    }}
                    className="object-cover"
                  />
                ) : portraitPublicId ? (
                  <Image
                    src={getMediaUrl({ path: portraitPublicId })}
                    alt={profile.name}
                    fill
                    sizes="(max-width: 1023px) 80vw, 370px"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center bg-[#fff0e5] text-6xl font-bold text-[#e36005]">
                    {profile.initials}
                  </div>
                )}
              </div>
            </div>
            <h2 className="mt-4 text-xl font-bold leading-tight text-[#101f50] sm:text-2xl">
              {profile.name}
            </h2>
            <span className="mt-2 inline-flex rounded-full bg-gradient-to-r from-[#d43604] to-[#f47712] px-5 py-1.5 text-sm font-semibold text-white">
              {profile.role}
            </span>
            <p className="mt-2 text-sm leading-5 text-[#252b4e]">
              Satyam International School
              <br />
              Zamania, Ghazipur (U.P.) – 232329
            </p>
          </aside>

          <article className="py-2">
            <div className="flex items-center gap-3">
              <Rocket
                size={42}
                weight="duotone"
                className="shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <h2
                id="director-message-heading"
                className="text-2xl font-bold tracking-tight text-[#101f50] sm:text-3xl"
              >
                {messageTitle}
              </h2>
            </div>
            <div
              aria-hidden="true"
              className="mt-3 h-0.5 w-full bg-gradient-to-r from-[#e36005] to-transparent"
            />
            <h3 className="mt-5 text-lg font-bold text-[#101f50]">
              {isFounder
                ? "In remembrance of our founder"
                : isCounselor
                  ? "Dear Students, Parents and Well-wishers,"
                  : isActivityIncharge
                    ? "Dear Students, Parents and Well-wishers,"
                    : isCoordinator
                      ? "Working together for students"
                      : isVicePrincipal
                        ? "Supporting students, families and staff"
                        : "Dear Parents, Students and Well-wishers,"}
            </h3>
            <div className="mt-2 space-y-3 text-sm leading-6 text-[#252b4e] sm:text-base">
              {message.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
              ))}
            </div>
            {!isCounselor && (
              <p className="mt-5 border-l-4 border-[#f47712] pl-4 text-sm font-semibold leading-6 text-[#252b4e]">
                {isFounder ? "In grateful remembrance" : "With warm regards,"}
                <br />
                <span className="text-base text-[#101f50]">{profile.name}</span>
                <br />
                {profile.role}
              </p>
            )}
          </article>

          <aside className="flex flex-col justify-center gap-5 lg:py-8">
            <div className="rounded-3xl border border-[#fae4d8] bg-gradient-to-br from-[#fff0e5] to-[#fffaf7] p-5">
              <Target
                size={36}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h3 className="mt-2 text-lg font-bold text-[#101f50]">
                {pulloutTitle}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#252b4e]">
                {pulloutText}
              </p>
            </div>
            <div className="rounded-2xl bg-[#252b4e] p-4 text-white">
              <BookOpen
                size={28}
                weight="duotone"
                className="text-[#ff921f]"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm leading-5 text-white/90">
                Learning, character and community are at the heart of our
                school.
              </p>
            </div>
          </aside>
        </section>

        <section
          aria-label={
            isFounder
              ? "Our founding vision"
              : isCounselor
                ? "Counseling support for students"
                : isActivityIncharge
                  ? "Activity Incharge's focus areas"
                  : isCoordinator
                    ? "Coordinator's focus areas"
                    : isVicePrincipal
                      ? "Vice Principal's key focus areas"
                      : isPrincipal
                        ? "Principal's academic focus"
                        : "Managing Director's key focus"
          }
          className="grid gap-3 rounded-3xl border border-[#f5dfd1] bg-gradient-to-r from-[#fff0e5] via-white to-[#fff0e5] p-4 sm:grid-cols-2 lg:grid-cols-[.8fr_repeat(6,1fr)] lg:items-center lg:p-5"
        >
          <h2 className="flex items-center gap-3 rounded-2xl bg-[#252b4e] p-4 text-lg font-bold text-white">
            <Target
              size={40}
              weight="duotone"
              className="shrink-0 text-[#ff921f]"
              aria-hidden="true"
            />
            {isFounder
              ? "Founding Vision"
              : isCounselor
                ? "We Support Students In"
                : isActivityIncharge
                  ? "Activities Help Students Grow"
                  : isCoordinator
                    ? "Our Focus Areas"
                    : isVicePrincipal
                      ? "Our Key Focus Areas"
                      : isPrincipal
                        ? "Academic Focus"
                        : "Our Key Focus"}
          </h2>
          {keyFocus.map(({ label, Icon }) => (
            <div
              key={label}
              className="flex items-center gap-3 px-2 py-2 text-sm font-semibold text-[#101f50] lg:flex-col lg:text-center"
            >
              <Icon
                size={36}
                weight="duotone"
                className="shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <span>{label}</span>
            </div>
          ))}
        </section>

        {isCounselor && (
          <section
            aria-labelledby="counseling-support-heading"
            className="grid gap-4 lg:grid-cols-[1fr_280px]"
          >
            <div>
              <h2
                id="counseling-support-heading"
                className="mb-3 border-l-4 border-[#f47712] pl-4 text-2xl font-bold text-[#101f50]"
              >
                Our Counseling Support
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {counselorSupport.map(({ title, description, Icon, color }) => (
                  <article
                    key={title}
                    className="rounded-2xl border border-[#f3d8ca] bg-white/90 p-4 shadow-sm"
                  >
                    <div
                      className={`mb-3 grid size-11 place-items-center rounded-xl ${color}`}
                    >
                      <Icon size={26} weight="duotone" aria-hidden="true" />
                    </div>
                    <h3 className="font-bold text-[#101f50]">{title}</h3>
                    <p className="mt-1 text-sm leading-5 text-[#252b4e]">
                      {description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
            <aside className="self-end rounded-2xl border border-[#fae4d8] bg-gradient-to-br from-[#fff6f0] to-white p-5">
              <h3 className="text-xl font-bold text-[#101f50]">
                Need to Talk?
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#252b4e]">
                Students can ask a trusted teacher or contact the school office
                to find out how to reach the Counselor.
              </p>
            </aside>
          </section>
        )}
      </div>
    </main>
  );
}
