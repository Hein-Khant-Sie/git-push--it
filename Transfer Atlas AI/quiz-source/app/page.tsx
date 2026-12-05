"use client";

import { motion } from "framer-motion";
import { AnimatedBackground, GlassCard } from "@/components";
import CenteredContainer from "@/components/CenteredContainer";
import { Brusha } from "@/components/ui/brusha-illustration-studio-hero";

export default function LandingPage() {
  return (
    <>
      <AnimatedBackground />

      {/* Illustrated hero: the single Start Quiz call-to-action lives here */}
      <Brusha
        brand="CUNY Major Quiz"
        copy={{
          headline: ["Find your", "CUNY major"],
          description: [
            "Can’t figure out what to major in at CUNY?",
            "Most “major quizzes” ask the same fixed questions and give vague answers.",
            "This one adapts to you, one question at a time.",
          ],
          primaryCta: { label: "Start Quiz", href: "/interests-quiz/quiz/" },
        }}
      />

      <main className="relative z-10 p-4 md:p-8 py-16 md:py-20">
        <CenteredContainer maxWidth="4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            <GlassCard variant="strong">
              <h2 className="text-2xl font-semibold mb-6">Why This Quiz Is Different</h2>
              <div className="space-y-5 text-gray-300 text-sm leading-relaxed text-left">
                <div>
                  <p className="font-semibold text-white mb-1">Built for CUNY</p>
                  <p>
                    Most quizzes recommend broad fields like “business” or “science.”
                    This system evaluates specific majors and interdisciplinary programs
                    offered across CUNY's colleges, helping you explore options that exist here.
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-white mb-1">Adaptive Questioning</p>
                  <p>
                    The quiz pulls from a large bank of questions and dynamically chooses
                    the most informative next question based on your previous answers.
                    That means shorter quizzes and more precise results. Quizzes end
                    early if the algorithm is confident!
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-white mb-1">Information-Theoretic Design</p>
                  <p>
                    Behind the scenes, the system models your responses probabilistically and
                    uses Shannon entropy and Bayesian updating to reduce uncertainty about
                    your best-fit major.
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </CenteredContainer>
      </main>
    </>
  );
}
