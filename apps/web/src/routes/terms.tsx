import { createFileRoute, Link } from "@tanstack/react-router"
import { Button } from "@workspace/ui/components/button"
import { ArrowLeft } from "lucide-react"

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      { title: "Terms and Conditions — maile.uk" },
      {
        name: "description",
        content:
          "Terms and conditions for using maile.uk disposable email service.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
})

function TermsPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link to="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <div className="prose prose-sm dark:prose-invert max-w-none">
          <h1 className="mb-2 text-4xl font-bold">Terms and Conditions</h1>
          <p className="mb-8 text-muted-foreground">
            Last updated: April 21, 2026
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">1. Introduction</h2>
          <p>
            Welcome to maile.uk ("the Site"), owned and operated by Rumsan
            ("we", "us", "our" or "Rumsan"). These Terms and Conditions
            ("Terms") govern your access to and use of our website, services,
            features, and functionality (collectively, the "Services"). By
            accessing, browsing, using, or registering on our Site, you
            acknowledge that you have read, understood, and agree to be bound by
            these Terms in their entirety. If you do not agree to these Terms,
            do not use our Services.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">2. Changes to Terms</h2>
          <p>
            We may update, modify, or amend these Terms at any time without
            prior notice. We will indicate when changes are made by updating the
            "Last updated" date at the top of this page. Your continued use of
            the Services following any changes constitutes your acceptance of
            the updated Terms. We encourage you to review these Terms
            periodically to stay informed of any changes that may affect you.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            3. Use License and Restrictions
          </h2>
          <p>
            Rumsan grants you a personal, non-exclusive, non-transferable, and
            revocable license to use the Services solely for lawful purposes and
            for your personal use. You may not:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>Copy, modify, or create derivative works of the Services</li>
            <li>
              Reverse engineer, reverse assemble, or attempt to discover source
              code
            </li>
            <li>
              Sell, assign, sublicense, or transfer any right or access to the
              Services
            </li>
            <li>
              Use any automated means to access or scrape the Services (bots,
              spiders, scrapers)
            </li>
            <li>
              Use the Services for any unlawful, fraudulent, or malicious
              purpose
            </li>
            <li>
              Interfere with or disrupt the integrity or performance of the
              Services
            </li>
            <li>Gain unauthorized access to systems, networks, or data</li>
          </ul>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            4. Nature of Disposable Email Addresses
          </h2>
          <p>
            <strong>Important:</strong> Maile.uk provides temporary, disposable
            email addresses. All emails sent to public mailboxes are explicitly
            in the public domain. You have NO expectation of privacy or
            confidentiality for any emails sent to your maile.uk address. By
            using our Services, you acknowledge and accept these conditions:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>
              All emails may be read by any third party who knows the email
              address
            </li>
            <li>Emails are not encrypted or protected by password</li>
            <li>We do not monitor, verify, or control email content</li>
            <li>Emails may be accessed, viewed, or retained indefinitely</li>
            <li>We assume no responsibility for data privacy or security</li>
          </ul>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            5. Prohibited Uses and Content
          </h2>
          <p>You agree not to use the Services for:</p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>
              Sending or receiving any unlawful, immoral, harmful, threatening,
              abusive, harassing, defamatory, vulgar, obscene, or objectionable
              content
            </li>
            <li>
              Creating false identities or impersonating any person or entity
            </li>
            <li>
              Transmitting sensitive data including passwords, credit card
              numbers, social security numbers, or confidential information
            </li>
            <li>
              Uploading files containing viruses, malware, worms, or any
              disabling software that could harm systems or networks
            </li>
            <li>
              Sending unsolicited advertising, spam, promotional materials, or
              "junk mail"
            </li>
            <li>
              Violating any applicable local, state, national, or international
              laws or regulations
            </li>
            <li>Infringing on intellectual property rights of any party</li>
            <li>Harassment, stalking, or threatening behavior</li>
            <li>Engaging in fraudulent or deceptive practices</li>
          </ul>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            6. Global Legal Compliance and Prohibition of Illegal Activities
          </h2>
          <p className="font-semibold">
            YOU EXPRESSLY ACKNOWLEDGE AND AGREE THAT YOU WILL NOT USE THE
            SERVICES FOR ANY ILLEGAL ACTIVITIES, INCLUDING BUT NOT LIMITED TO:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>
              Any criminal activities or activities that constitute a crime
              under any law of any country, state, province, or municipality
            </li>
            <li>Fraud, forgery, money laundering, or financial crimes</li>
            <li>
              Facilitating, enabling, or promoting illegal acts of any kind
            </li>
            <li>
              Circumventing, evading, or violating laws, regulations, or legal
              processes of any jurisdiction
            </li>
            <li>Terrorism, extremism, or promoting violence</li>
            <li>Human trafficking, slavery, or exploitation of any kind</li>
            <li>
              Drug trafficking or facilitating the sale of illegal substances
            </li>
            <li>Weapons trafficking or facilitating illegal arms sales</li>
            <li>
              Hacking, unauthorized access to computer systems, or cybercrime
            </li>
            <li>Identity theft, account takeover, or phishing</li>
            <li>Blackmail, extortion, or coercion</li>
            <li>
              Any activity that violates sanctions, embargoes, or export control
              laws of any country
            </li>
            <li>
              Child exploitation, abuse, or any illegal activity involving
              minors
            </li>
            <li>
              Any activity prohibited by the laws of your country, the country
              where Rumsan operates, or any other jurisdiction whose laws apply
              to you
            </li>
          </ul>
          <p>
            You represent and warrant that your use of the Services complies
            with all applicable laws in your jurisdiction and in the United
            States. Rumsan reserves the right to deny, restrict, or terminate
            access to the Services if we have reasonable grounds to believe you
            are or may be using the Services for any illegal purpose. Rumsan may
            cooperate with law enforcement and governmental authorities to
            investigate and prosecute illegal activity.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            7. Data Transmission and Security
          </h2>
          <p>You understand and accept that:</p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>
              Email transmission over the internet is not completely secure
            </li>
            <li>
              We make no warranties regarding the security of our Services
            </li>
            <li>
              You are solely responsible for protecting your account credentials
            </li>
            <li>
              You must notify us immediately of any unauthorized access to your
              account
            </li>
            <li>
              You may be held liable for any damages resulting from your failure
              to protect your account information
            </li>
          </ul>

          <h2 className="mt-8 mb-4 text-2xl font-bold">8. Disclaimers</h2>
          <p className="font-semibold">
            THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT
            WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED.
          </p>
          <p>
            To the fullest extent permitted by law, we disclaim all warranties,
            including but not limited to:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>
              Implied warranties of merchantability, fitness for a particular
              purpose, or non-infringement
            </li>
            <li>
              Warranties that the Services will be uninterrupted, error-free, or
              free from viruses or harmful components
            </li>
            <li>
              Warranties regarding accuracy, reliability, completeness, or
              security of content or Services
            </li>
            <li>Any warranty that defects will be corrected</li>
          </ul>
          <p>
            We make no representation that emails will be delivered, retained,
            or accessible. The Services may be modified, suspended, or
            terminated at any time without notice.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            9. Limitations of Liability
          </h2>
          <p className="font-semibold">
            IN NO EVENT SHALL RUMSAN, ITS OFFICERS, DIRECTORS, EMPLOYEES,
            AGENTS, OR AFFILIATES BE LIABLE TO YOU FOR ANY DIRECT, INDIRECT,
            INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES.
          </p>
          <p>
            This includes but is not limited to damages for: loss of profits,
            data, revenue, goodwill, use, business interruption, or any other
            loss, even if Rumsan has been advised of the possibility of such
            damages. This limitation applies regardless of the cause of action
            or theory of liability, whether in contract, tort, negligence, or
            otherwise.
          </p>
          <p>
            To the extent not prohibited by law, your sole remedy for any
            dissatisfaction with the Services is to stop using them. In
            jurisdictions that do not allow limitation of liability, our
            liability shall be limited to the maximum extent permitted by law.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">10. Indemnification</h2>
          <p>
            You agree to indemnify, defend, and hold harmless Rumsan and its
            officers, directors, employees, and agents from any claims, damages,
            liabilities, costs, or expenses (including attorneys' fees) arising
            from or related to:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>Your use or misuse of the Services</li>
            <li>Your violation of these Terms</li>
            <li>Your violation of any applicable laws or regulations</li>
            <li>Content transmitted through your account</li>
            <li>
              Any third-party claims arising from your use of the Services
            </li>
            <li>Your infringement of any third-party rights</li>
          </ul>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            11. Intellectual Property Rights
          </h2>
          <p>
            You acknowledge that Rumsan owns or has licensed all right, title,
            and interest in and to the Services, including all software, code,
            design, content, and materials. You acquire no ownership interest in
            the Services by using them. All rights not expressly granted in
            these Terms are reserved by Rumsan.
          </p>
          <p>
            Any content you submit to the Services may be used by Rumsan in
            accordance with our Privacy Policy.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            12. Links and Third-Party Services
          </h2>
          <p>
            Our Services may contain links to third-party websites and services
            that are not under our control. We do not endorse or assume any
            responsibility for these third-party sites or services. Your use of
            third-party websites is subject to their terms and conditions. We
            disclaim all liability for third-party content, services, or sites.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            13. Accounts and Passwords
          </h2>
          <p>
            If you register for an account or set up a password, you are
            entirely responsible for maintaining the confidentiality of your
            account information. You agree to:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>Provide accurate, current, and complete information</li>
            <li>
              Notify us immediately of any unauthorized use of your account
            </li>
            <li>Not share your account credentials with others</li>
            <li>Not use another person's account without permission</li>
          </ul>
          <p>
            We cannot and will not be liable for losses incurred due to
            unauthorized use of your account. Users must be 18 years or older,
            or have parental/guardian consent to use the Services.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            14. Termination and Suspension
          </h2>
          <p>
            We reserve the right to terminate, suspend, or restrict your access
            to the Services at any time, with or without cause, and without
            prior notice or liability. We may do this to:
          </p>
          <ul className="my-4 list-inside list-disc space-y-2">
            <li>Enforce compliance with these Terms</li>
            <li>Protect the security or integrity of the Services</li>
            <li>Prevent abuse or violation of laws</li>
            <li>Respond to legal requests or governmental action</li>
            <li>For any other reason at our sole discretion</li>
          </ul>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            15. No Obligation to Monitor Content
          </h2>
          <p>
            While we reserve the right to monitor the Services at any time, we
            have no obligation to do so. We do not actively review, verify, or
            endorse any content transmitted through our Services. We are not
            responsible for third-party content, including any submissions made
            by other users.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            16. Governing Law and Jurisdiction
          </h2>
          <p>
            These Terms are governed by and construed under the laws applicable
            in the jurisdiction where Rumsan operates, without regard to
            conflicts of law principles. Any legal action or proceeding arising
            from these Terms shall be exclusively brought in the courts of that
            jurisdiction, and you consent to personal jurisdiction therein.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">17. Severability</h2>
          <p>
            If any provision of these Terms is found to be unlawful, void, or
            unenforceable, that provision shall be deemed severable and shall
            not affect the validity or enforceability of any remaining
            provisions. These Terms shall remain in full force and effect to the
            fullest extent permitted by law.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">18. Entire Agreement</h2>
          <p>
            These Terms, together with any other agreements and policies
            (including our Privacy Policy), constitute the entire legal
            agreement between you and Rumsan regarding your use of the Services.
            These Terms supersede all prior agreements, understandings, and
            communications between you and Rumsan. No waiver of any provision of
            these Terms by Rumsan shall constitute a waiver of any other
            provision or right.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold">
            19. Contact Information
          </h2>
          <p>
            If you have any questions, concerns, or feedback regarding these
            Terms or our Services, please contact us at:
          </p>
          <p className="mt-4">
            <strong>Rumsan</strong>
            <br />
            Email: support@rumsan.com
            <br />
            Website: https://rumsan.com
          </p>

          <hr className="my-8" />
          <p className="text-sm text-muted-foreground">
            By using maile.uk, you acknowledge that you have read, understood,
            and agree to be bound by these Terms and Conditions.
          </p>
        </div>
      </div>
    </div>
  )
}
