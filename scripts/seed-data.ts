// Single source of truth for all public site content.
// The public site reads this content from Neon at runtime; nothing here is
// imported by the app. Run `npm run db:seed` to write it to the database.

const u = (id: string, w = 1800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const seed: any = {
  settings: {
    site: {
      name: "CANAVEDA",
      url: "https://canaveda.astranovaint.com",
      tagline: "Inspired by Nature, Made for Life.",
      description:
        "Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers including nettle, banana and linen.",
      shortDescription:
        "Natural Fiber Research & Development company building proprietary materials, textiles, food ingredients and finished products from regenerative fibers.",
      email: "contact@canaveda.com",
      address: "Address available upon request",
      phone: "",
      logo: "/logo/logo.jpeg",
      icon: "/logo/canaveda-icon.png",
      socials: { linkedin: "", instagram: "", youtube: "" },
    },
    header: {
      brandName: "CANAVEDA",
      ctaLabel: "Partner With Us",
      ctaHref: "/partnerships",
      searchPlaceholder: "Search products, technologies, fibers…",
    },
    mobileNav: [
      { href: "/", label: "Home", icon: "Home" },
      { href: "/natural-fibers", label: "Fibers", icon: "Leaf" },
      { href: "/technology", label: "Technology", icon: "FlaskConical" },
      { href: "/products", label: "Products", icon: "Package" },
    ],
    footer: {
      groups: [
        {
          title: "Platform",
          hrefs: ["/natural-fibers", "/technology", "/products", "/applications"],
        },
        {
          title: "Company",
          hrefs: ["/about", "/rd-lab", "/commercialization", "/news", "/partnerships", "/contact"],
        },
      ],
      cardTitle: "Build with natural fibers.",
      cardBody: "Explore product development and research collaboration.",
      cardCta: "Partner With Us",
      cardImage: u("photo-1464226184884-fa280b87c399", 1200),
      legalLinks: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
      adminLabel: "Admin",
    },
    forms: {
      contactTypes: [
        "Product Inquiry",
        "Partnership",
        "Research Collaboration",
        "Media / Press",
        "General Inquiry",
        "Other",
      ],
      partnershipTypes: [
        "R&D Partnership",
        "Technology Licensing",
        "Joint Venture",
        "Product Development",
        "Research Partnership",
        "Manufacturing / Supply",
        "Investment / Development",
        "Other",
      ],
    },
    ui: {
      productDetail: {
        featureHeading: "Developed for real-world application.",
        applicationsHeading: "Applications",
        interestedTitle: "Interested in this product?",
        interestedBody:
          "We work with partners on product development, sourcing and application-specific material requirements.",
        ctaLabel: "Inquire About This Product",
        morePrefix: "More in",
        backLabel: "Back to products",
      },
      technologyDetail: {
        featureHeading: "Technology built for real application.",
        featuresHeading: "Key features",
        applicationsHeading: "Applications",
        researchHeading: "Research context",
        exploreHeading: "Explore the platform",
        backLabel: "Back to technologies",
      },
      newsDetail: {
        backLabel: "Back to news",
        relatedHeading: "More insights",
      },
    },
    homepage: {
      heroTitle: "Engineering the Future of",
      heroAccent: "Natural Materials.",
      heroDescription:
        "Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers including nettle, banana and linen.",
      heroPrimaryLabel: "Explore Our Technologies",
      heroPrimaryHref: "/technology",
      heroSecondaryLabel: "View Products",
      heroSecondaryHref: "/products",
      heroImage: u("photo-1523348837708-15d4a09cfac2"),
      heroImageAlt: "Natural hemp fiber field",
      aboutTitle: "From Natural Fibers to New Possibilities.",
      aboutBody:
        "Canaveda is a natural-fiber research and development company building the next generation of materials from regenerative fibers. We work across the value chain — from fiber science and material development to product-ready applications — creating sustainable solutions for textiles, food, biomaterials and beyond.",
      aboutImage: u("photo-1470058869958-2a77ade41c02", 1200),
      aboutImageAlt: "Natural fibers and botanical materials",
      aboutBadgeTitle: "Multi-fiber",
      aboutBadgeText:
        "A platform built on hemp, nettle, banana, linen and emerging natural fibers.",
      aboutStats: [
        { value: "5+", label: "Natural fiber streams" },
        { value: "8+", label: "Technology platforms" },
        { value: "12+", label: "Product concepts" },
        { value: "End-to-end", label: "R&D to commercialization" },
      ],
      aboutLinkLabel: "Learn about our platform",
      fibersTitle: "Diverse Fibers. Infinite Possibilities.",
      fibersIntro:
        "Canaveda works with a growing portfolio of natural and regenerative fibers, each selected for its material potential, performance characteristics and sustainability value.",
      techTitle: "Built on Science, Process and Material Innovation.",
      techIntro:
        "Our work goes beyond raw fiber. Canaveda develops technologies and know-how that turn natural materials into scalable, application-ready solutions.",
      techLinkLabel: "Explore Technologies",
      pillarsTitle: "A Natural-Material Platform Built for Real-World Impact.",
      pillarsIntro:
        "We combine research depth, material innovation and a practical path to market — creating value for partners across industries.",
      pillars: [
        {
          icon: "FlaskConical",
          title: "Research & Development",
          text: "Applied research across fiber science, processing and material formulation.",
        },
        {
          icon: "ShieldCheck",
          title: "Technology & IP",
          text: "Building a defensible platform of know-how, process and material technologies.",
        },
        {
          icon: "Sprout",
          title: "Natural Fiber Platform",
          text: "A diverse portfolio of regenerative fibers beyond a single material story.",
        },
        {
          icon: "Recycle",
          title: "Sustainable Innovation",
          text: "Designing materials that balance performance with environmental responsibility.",
        },
      ],
      productsTitle: "Natural Materials, Ready for Application.",
      productsIntro:
        "From yarns and fabrics to biomaterials and food ingredients, Canaveda products are built on a foundation of natural-fiber innovation.",
      productsLinkLabel: "View All Products",
      applicationsTitle: "One Platform. Many Industries.",
      applicationsIntro:
        "Canaveda technologies and materials are designed to serve diverse markets — wherever natural performance, sustainability and innovation matter.",
      applicationsLinkLabel: "See all applications",
      applicationImages: [
        { src: u("photo-1529139574466-a303027c1d8b", 900), alt: "Natural fiber textile application" },
        { src: u("photo-1618221195710-dd6b41faaea6", 900), alt: "Sustainable interior material application" },
      ],
      ctaTitle: "Let's Build the Future of Natural Materials.",
      ctaBody:
        "We collaborate with brands, manufacturers, researchers and innovators to bring natural-fiber technologies from concept to market.",
      ctaPrimaryLabel: "Contact Us",
      ctaPrimaryHref: "/contact",
      ctaSecondaryLabel: "Explore Partnerships",
      ctaSecondaryHref: "/partnerships",
    },
    "page.about": {
      blocks: [
        {
          type: "text",
          title: "From Natural Fibers to New Possibilities.",
          paragraphs: [
            "Canaveda was founded on a simple belief: nature already holds the building blocks for the materials of the future. By combining natural-fiber knowledge with material science, we transform regenerative fibers into textiles, biomaterials, food ingredients and finished products.",
            "Our platform begins with hemp and extends to nettle, banana, linen and other regenerative fibers — giving us the flexibility to develop solutions for diverse industries while staying grounded in a single purpose: making better materials for life.",
          ],
          image: u("photo-1501004318641-b39e6451bec6", 1200),
          imageAlt: "Natural hemp plants in a field",
        },
        {
          type: "cards",
          columns: 2,
          items: [
            {
              icon: "Target",
              title: "Turning regenerative fibers into real-world solutions.",
              text: "To research, develop and scale natural-fiber materials and products that help industries move toward more responsible, high-performance alternatives.",
            },
            {
              icon: "Eye",
              title: "A world built with nature's smartest fibers.",
              text: "To become a global natural-fiber R&D and IP company whose platforms power the next generation of materials, textiles and sustainable products.",
              highlight: true,
            },
          ],
        },
        {
          type: "cards",
          title: "Principles That Guide Our Work.",
          columns: 3,
          items: [
            { icon: "Leaf", title: "Sustainable Resources", text: "We prioritize regenerative natural fibers and responsible sourcing pathways." },
            { icon: "FlaskConical", title: "Science-Driven Innovation", text: "Research, formulation and testing guide our material development." },
            { icon: "Globe2", title: "Global Impact", text: "We design platforms and partnerships that scale across industries and regions." },
            { icon: "Recycle", title: "Circular Thinking", text: "We explore ways to turn natural and agricultural resources into lasting value." },
            { icon: "Heart", title: "Collaborative Partnership", text: "We work with farmers, mills, brands and researchers across the value chain." },
            { icon: "Target", title: "Purposeful Design", text: "Every material is developed with real applications and real users in mind." },
          ],
        },
        {
          type: "text",
          title: "Grown by Nature. Chosen with Care.",
          paragraphs: [
            "We focus on regenerative natural fibers — including hemp, nettle, banana and linen — that can be cultivated and processed with respect for land, communities and long-term value.",
            "Our sourcing approach supports responsible material development and encourages closer collaboration with farmers and local partners.",
          ],
          image: u("photo-1464226184884-fa280b87c399", 1200),
          imageAlt: "Natural fiber agricultural sourcing",
          reverse: true,
          tone: "botanical",
        },
        {
          type: "text",
          title: "Science at the Core.",
          paragraphs: [
            "Canaveda is built around research and development. We study fibers, develop formulations, prototype materials and validate applications — building the know-how that becomes our intellectual property.",
            "This R&D-first model allows us to work across textiles, materials, composites and food ingredients while staying focused on what we do best: turning natural fibers into usable technology.",
          ],
          image: u("photo-1532187863486-abf9dbad1b69", 1200),
          imageAlt: "Research and development laboratory",
        },
        {
          type: "stats",
          title: "Built for Global Collaboration.",
          intro:
            "Natural-fiber innovation matters most when it reaches real industries. Canaveda works with brands, manufacturers, researchers and development partners to bring material solutions from concept to market.",
          tone: "forest",
          items: [
            { value: "5+", label: "Fiber platforms" },
            { value: "8+", label: "Application sectors" },
            { value: "3", label: "Core business verticals" },
            { value: "1", label: "Integrated R&D vision" },
          ],
        },
      ],
    },
    "page.rd-lab": {
      blocks: [
        {
          type: "text",
          title: "From Fiber Science to Applied Innovation.",
          paragraphs: [
            "Our R&D platform brings together the capabilities needed to move natural fibers from raw material to application-ready solutions. We work iteratively — testing, learning and refining with partners.",
          ],
        },
        {
          type: "cards",
          columns: 4,
          tone: "cream",
          note: "Capabilities described reflect Canaveda's R&D focus areas and development platform. Specific equipment, certifications and testing protocols are shared in relevant partner contexts.",
          items: [
            { icon: "Search", title: "Fiber Analysis", text: "Characterizing natural fibers to understand structure, behavior and application potential." },
            { icon: "Spline", title: "Yarn Development", text: "Exploring spinning, blending and yarn formation for textile and technical uses." },
            { icon: "Layers", title: "Fabric Development", text: "Developing woven and knitted constructions tailored to performance and feel." },
            { icon: "FlaskConical", title: "Material Formulation", text: "Formulating bio-based materials and composites for targeted applications." },
            { icon: "Boxes", title: "Composite Development", text: "Combining natural fibers with matrices to explore lightweight material systems." },
            { icon: "Wrench", title: "Prototype Development", text: "Turning concepts into tangible prototypes for evaluation and iteration." },
            { icon: "ShieldCheck", title: "Product Testing", text: "Assessing prototypes against application requirements in collaboration with partners." },
            { icon: "Microscope", title: "Application Research", text: "Mapping material capabilities to real industry needs and use cases." },
          ],
        },
        {
          type: "text",
          title: "A Structured Path from Fiber to Market.",
          image: u("photo-1582719478250-c89cae4dc85b", 1200),
          imageAlt: "Material research and laboratory work",
          tone: "cream",
          list: {
            numbered: true,
            items: ["Fiber Characterization", "Processing", "Blending", "Formulation", "Prototyping", "Testing", "Commercialization"],
          },
        },
        {
          type: "text",
          title: "Built for Collaboration.",
          paragraphs: [
            "Canaveda's lab is not an isolated research space — it is a collaboration platform. We work with manufacturers, brands, universities and industrial partners to co-develop materials that meet real performance and market needs.",
          ],
          tone: "forest",
        },
      ],
    },
    "page.commercialization": {
      blocks: [
        {
          type: "text",
          title: "A Clear Path from Research to Scale.",
          paragraphs: [
            "Every Canaveda solution moves through a deliberate process — from fiber selection and research to validation, IP and commercialization. This structure allows us to collaborate effectively with partners at every stage.",
          ],
        },
        {
          type: "cards",
          columns: 2,
          numbered: true,
          tone: "cream",
          items: [
            { icon: "Sprout", title: "Raw Fiber", text: "Sourcing and selecting regenerative natural fibers such as hemp, nettle, banana and linen as the foundation for development." },
            { icon: "Microscope", title: "Research & Characterization", text: "Analyzing fiber properties, structure and behavior to understand performance potential and suitability for applications." },
            { icon: "Settings2", title: "Processing & Formulation", text: "Developing processing methods and material formulations that translate raw fiber into workable inputs." },
            { icon: "Spline", title: "Material / Yarn Development", text: "Creating yarns, fabrics, composites and material systems tailored to target applications." },
            { icon: "FlaskConical", title: "Prototyping", text: "Building prototypes to evaluate form, function and feasibility in real-world contexts." },
            { icon: "ShieldCheck", title: "Testing & Validation", text: "Assessing prototypes against application requirements and refining performance with partner feedback." },
            { icon: "FileBadge", title: "IP & Patents", text: "Protecting developed know-how, processes and designs through appropriate intellectual property pathways where applicable." },
            { icon: "Factory", title: "Pilot Production", text: "Scaling from prototype to pilot runs to validate manufacturability and consistency." },
            { icon: "Rocket", title: "Commercialization", text: "Bringing validated solutions to market through manufacturing partners, brands and product channels." },
            { icon: "Globe", title: "Global Licensing", text: "Enabling broader adoption through technology licensing and strategic partnerships across regions." },
          ],
        },
        {
          type: "cards",
          columns: 3,
          tone: "forest",
          title: "Built for Partnership & Scale.",
          intro:
            "Canaveda is structured as an R&D and IP company. We bring natural-fiber innovation to market through flexible collaboration models that fit the needs of brands, manufacturers and investors.",
          items: [
            { icon: "BadgeCheck", title: "Technology Licensing", text: "License Canaveda-developed formulations, processes and know-how to manufacturing and brand partners." },
            { icon: "Handshake", title: "Joint Ventures", text: "Co-build ventures with strategic partners to bring natural-fiber solutions to specific markets or sectors." },
            { icon: "Building2", title: "Industrial Partnerships", text: "Collaborate with mills and manufacturers to integrate Canaveda materials into production." },
            { icon: "FlaskRound", title: "Product Development", text: "Co-develop products with brands seeking natural-fiber alternatives for their lines." },
            { icon: "Briefcase", title: "Own Brand Development", text: "Selectively develop Canaveda-led products that demonstrate the potential of our platforms." },
          ],
        },
      ],
    },
    "page.partnerships": {
      blocks: [
        {
          type: "text",
          title: "Built for Meaningful Partnership.",
          paragraphs: [
            "Canaveda partners with organizations that want to bring natural-fiber innovation into real products and industries. Whether you are a brand, manufacturer, researcher or investor, we can shape a collaboration model that fits.",
          ],
        },
        {
          type: "cards",
          columns: 3,
          tone: "cream",
          items: [
            { icon: "FlaskConical", title: "R&D Partnerships", text: "Collaborate on research programs to explore new natural-fiber materials and applications." },
            { icon: "BadgeCheck", title: "Technology Licensing", text: "Access Canaveda-developed formulations, processes and material know-how." },
            { icon: "Handshake", title: "Joint Ventures", text: "Build strategic ventures to bring natural-fiber solutions to specific markets." },
            { icon: "Building2", title: "Product Development", text: "Co-develop products with Canaveda's material and textile platforms." },
            { icon: "GraduationCap", title: "Research Partnerships", text: "Work with Canaveda alongside universities and research institutions." },
          ],
        },
      ],
      form: {
        title: "Let's Build Together.",
        intro:
          "Tell us about your organization and how you'd like to collaborate. Our team will review your inquiry and follow up to explore the right next step.",
        whoTitle: "Who we work with",
        whoText:
          "Brands & manufacturers, textile mills, researchers & universities, farmers & communities, investors & development partners, government & NGOs, and industrial partners.",
        responseTitle: "Response",
        responseText:
          "We review every inquiry and respond to relevant partnership opportunities.",
        formTitle: "Partnership Inquiry",
        formNote: "Fields marked with * are required.",
      },
    },
    "page.contact": {
      sectionTitle: "Let's Start a Conversation.",
      intro:
        "Reach out for product inquiries, partnership discussions, research collaboration or general questions.",
      emailLabel: "Email",
      emailNote: "We respond to inquiries from brands, partners and researchers.",
      locationLabel: "Location",
      locationNote: "Shared with partners during engagement.",
      businessLabel: "Business Inquiries",
      businessText:
        "We welcome inquiries from brands, manufacturers, researchers and partners worldwide.",
      formTitle: "Send a Message",
      formNote: "Fields marked with * are required.",
    },
    "page.natural-fibers": {
      introTitle: "One Platform. Many Natural Pathways.",
      introBody:
        "Canaveda does not treat hemp as a single-product story. We use it as the starting point of a broader natural-fiber platform that includes nettle, banana, linen and other regenerative fibers. This gives us the flexibility to develop the right material for the right application.",
      flowTitle: "From Fiber to Real-World Impact.",
      flow: [
        { icon: "Sprout", label: "Fiber Preparation" },
        { icon: "Spline", label: "Yarn & Fabric Development" },
        { icon: "FlaskConical", label: "Material Formulation" },
        { icon: "PackageCheck", label: "Product Development" },
        { icon: "Factory", label: "Commercial Scale" },
      ],
    },
    "page.technology": {
      introTitle: "From Research to Real-World Applications.",
      introBody:
        "Each Canaveda technology represents a platform of research, formulation, prototyping and application development. We work with partners to adapt these platforms to specific industry needs and to bring natural-fiber innovation to market.",
      note: "Note: Technologies are presented as R&D and development platforms. Specific performance claims, certifications and patent details are shared in appropriate partner and project contexts.",
    },
    "page.products": {
      note: "Canaveda products are developed for B2B and partnership contexts. For specifications, samples or collaboration inquiries, please contact our team.",
      emptyTitle: "No products found",
      emptyText: "Try a different category or search term.",
      searchPlaceholder: "Search products...",
    },
    "page.applications": {
      materialsHeading: "Relevant material types",
      usesHeading: "Potential applications",
      relatedHeading: "Related technologies",
      quote: "Renewable fibers. Real solutions. A cleaner planet.",
    },
    notFound: {
      title: "Page not found",
      body: "The page you are looking for may have been moved or does not exist. Explore Canaveda's natural-fiber platform instead.",
      homeLabel: "Go Home",
      productsLabel: "View Products",
    },
    "page.news": {
      searchPlaceholder: "Search articles...",
      emptyTitle: "No articles found",
      emptyText: "Try a different category or search term.",
    },
    "page.privacy-policy": {
      updated: "December 2026",
      sections: [
        { title: "Information We Collect", body: "We collect the information you choose to share with us through the contact and partnership forms on this website — such as your name, organization, email address and message. We may also collect standard technical information (browser type, pages visited) to understand how the site is used." },
        { title: "How We Use Information", body: "Information you submit is used to respond to inquiries, evaluate partnership or research opportunities and improve the website. We do not sell personal information." },
        { title: "Sharing", body: "We only share information with team members and service providers who need it to respond to your inquiry, or where required by law. We do not disclose submitted information to third parties for their own marketing." },
        { title: "Retention and Security", body: "Inquiries are retained only as long as needed for the purpose they were submitted. We apply reasonable technical and organizational measures to protect the information we hold." },
        { title: "Your Choices", body: "You may request access to, correction of, or deletion of the information you have submitted to us by contacting us by email. We will respond within a reasonable period." },
      ],
      asideTitle: "Questions?",
      asideText: "For privacy questions or requests, contact us at",
    },
    "page.terms": {
      updated: "December 2026",
      sections: [
        { title: "Use of This Website", body: "This website provides information about Canaveda's natural-fiber research, technology platforms and product concepts. You may browse and use the site for lawful, informational purposes. You may not attempt to disrupt the site or access restricted areas without authorization." },
        { title: "Content and Intellectual Property", body: "Text, imagery, brand elements and descriptions on this website belong to Canaveda or are used with permission. Technology and product descriptions are presented as research and development platforms; specific performance claims, certifications and patent details are shared only in appropriate partner and project contexts." },
        { title: "Inquiries", body: "Submitting a contact or partnership form does not create a binding agreement, partnership or confidential relationship. Any collaboration is governed by a separate written agreement." },
        { title: "Third-Party Links", body: "The site may link to third-party websites. We are not responsible for their content, policies or availability." },
        { title: "Changes", body: "We may update these terms as the website and our activities evolve. The version published here is the current version." },
      ],
      asideTitle: "Contact",
      asideText: "For questions about these terms, reach us at",
    },
  },

  menus: {
    header: [
      { label: "About", href: "/about" },
      { label: "Natural Fibers", href: "/natural-fibers" },
      { label: "Technology & IP", href: "/technology" },
      { label: "Products", href: "/products" },
      { label: "Applications", href: "/applications" },
      { label: "R&D Lab", href: "/rd-lab" },
      { label: "Commercialization", href: "/commercialization" },
      { label: "News", href: "/news" },
      { label: "Contact", href: "/contact" },
    ],
    footer: [
      { label: "About", href: "/about" },
      { label: "Natural Fibers", href: "/natural-fibers" },
      { label: "Technology & IP", href: "/technology" },
      { label: "Products", href: "/products" },
      { label: "Applications", href: "/applications" },
      { label: "R&D Lab", href: "/rd-lab" },
      { label: "Commercialization", href: "/commercialization" },
      { label: "Partnerships", href: "/partnerships" },
      { label: "News", href: "/news" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },

  pages: [
    {
      slug: "home",
      title: "Home",
      subtitle: "Inspired by Nature, Made for Life.",
      heroHeading: "Engineering the Future of Natural Materials.",
      heroDescription:
        "Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers including nettle, banana and linen.",
      image: u("photo-1523348837708-15d4a09cfac2"),
      seoTitle: "CANAVEDA | Natural Fiber Research & Development",
      seoDescription:
        "Canaveda is a natural-fiber research and development company creating next-generation materials, textiles, food ingredients and finished products from hemp and regenerative natural fibers.",
    },
    {
      slug: "about",
      title: "About",
      subtitle: "About Canaveda",
      heroHeading: "Rooted in Nature. Driven by Science.",
      heroDescription:
        "Canaveda is a natural-fiber research and development company building the next generation of materials from regenerative fibers.",
      image: u("photo-1470058869958-2a77ade41c02"),
      seoTitle: "About Canaveda - Natural Fiber Research & Development",
      seoDescription:
        "Canaveda builds the next generation of materials from regenerative natural fibers.",
    },
    {
      slug: "natural-fibers",
      title: "Natural Fiber Platform",
      subtitle: "Natural Fiber Platform",
      heroHeading: "Diverse Fibers. Infinite Possibilities.",
      heroDescription:
        "Canaveda builds a multi-fiber platform that turns regenerative natural resources into textiles, materials, ingredients and products.",
      image: u("photo-1441974231531-c6227db76b6e"),
      seoTitle: "Canaveda natural fiber platform",
      seoDescription:
        "A multi-fiber platform across hemp, nettle, banana, linen and other regenerative fibers.",
    },
    {
      slug: "technology",
      title: "Technology & IP",
      subtitle: "Technology & IP",
      heroHeading: "Building Intellectual Property From Nature.",
      heroDescription:
        "Canaveda develops material technologies and know-how across textiles, biomaterials, composites and food ingredients - creating a platform designed for licensing, partnership and scale.",
      image: u("photo-1532187863486-abf9dbad1b69"),
      seoTitle: "Canaveda technology and intellectual property",
      seoDescription:
        "Material technologies and know-how across textiles, biomaterials, composites and food ingredients.",
    },
    {
      slug: "products",
      title: "Products",
      subtitle: "Products",
      heroHeading: "High-Performance Natural Materials for a Sustainable Future.",
      heroDescription:
        "From yarns and fabrics to biomaterials and food ingredients, Canaveda products are built on regenerative natural-fiber innovation.",
      image: u("photo-1558171813-4c088753af8f"),
      seoTitle: "Canaveda products",
      seoDescription:
        "Natural-fiber yarns, fabrics, materials and food ingredients.",
    },
    {
      slug: "applications",
      title: "Applications",
      subtitle: "Applications",
      heroHeading: "Natural Fibers. Engineered for Industry.",
      heroDescription:
        "Canaveda platforms serve diverse industries with natural-fiber materials, textiles and ingredients designed for real-world performance.",
      image: u("photo-1503376780353-7e6692767b70"),
      seoTitle: "Canaveda applications",
      seoDescription:
        "Natural-fiber materials and ingredients for apparel, home, automotive, construction, packaging, furniture and food.",
    },
    {
      slug: "rd-lab",
      title: "R&D Lab",
      subtitle: "R&D Lab",
      heroHeading: "Where Natural Fibers Become New Materials.",
      heroDescription:
        "Canaveda's research and development work connects fiber science, material formulation and application development under one platform.",
      image: u("photo-1532187863486-abf9dbad1b69"),
      seoTitle: "Canaveda R&D Lab",
      seoDescription:
        "Fiber science, material formulation and application development under one platform.",
    },
    {
      slug: "commercialization",
      title: "R&D to Commercialization",
      subtitle: "R&D to Commercialization",
      heroHeading: "From Fiber to Market.",
      heroDescription:
        "Canaveda follows a structured innovation pipeline that turns regenerative natural fibers into validated, scalable solutions.",
      image: u("photo-1581091226825-a6a2a5aee158"),
      seoTitle: "Canaveda commercialization pipeline",
      seoDescription:
        "A structured innovation pipeline from raw fiber to validated, scalable solutions.",
    },
    {
      slug: "partnerships",
      title: "Partnerships",
      subtitle: "Partnerships",
      heroHeading: "Partner With Canaveda",
      heroDescription:
        "Let's build the next generation of natural materials. We collaborate across the value chain to turn natural-fiber innovation into scalable solutions.",
      image: u("photo-1521737711867-e3b97375f902"),
      seoTitle: "Partner with Canaveda",
      seoDescription:
        "Collaborate across research, technology licensing, product development and manufacturing.",
    },
    {
      slug: "news",
      title: "News & Research",
      subtitle: "News & Research",
      heroHeading: "Insights from the World of Natural Fibers.",
      heroDescription:
        "Research perspectives, material innovation stories and company updates from the Canaveda platform.",
      image: u("photo-1497366811353-6870744d04b2"),
      seoTitle: "Canaveda news and research",
      seoDescription:
        "Research perspectives, material innovation stories and company updates.",
    },
    {
      slug: "contact",
      title: "Contact",
      subtitle: "Contact",
      heroHeading: "Get in Touch.",
      heroDescription:
        "We'd love to hear from you. Whether you're exploring materials, partnership opportunities or research collaboration, the Canaveda team is here to connect.",
      image: u("photo-1497366216548-37526070297c"),
      seoTitle: "Contact Canaveda",
      seoDescription:
        "Contact the Canaveda team about materials, partnerships and research collaboration.",
    },
    {
      slug: "privacy-policy",
      title: "Privacy Policy",
      subtitle: "Privacy Policy",
      heroHeading: "Privacy Policy",
      heroDescription: "How Canaveda handles the information you share through this website.",
      image: u("photo-1469474968028-56623f02e42e"),
      seoTitle: "Privada Policy",
      seoDescription: "How Canaveda handles the information you share through this website.",
    },
    {
      slug: "terms",
      title: "Terms & Conditions",
      subtitle: "Terms & Conditions",
      heroHeading: "Terms & Conditions",
      heroDescription: "The terms that apply to your use of the Canaveda website.",
      image: u("photo-1521737711867-e3b97375f902"),
      seoTitle: "Terms & Conditions",
      seoDescription: "The terms that apply to your use of the Canaveda website.",
    },
  ],

  categories: ["Textiles", "Materials", "Food", "Finished Products"],

  fibers: [
    {
      slug: "hemp",
      name: "Hemp",
      short: "Primary R&D platform for advanced textiles, biomaterials, composites and food ingredients.",
      description:
        "Hemp is Canaveda's primary research and development platform. Its versatility supports advanced textiles, biomaterials, composites and food ingredients, enabling a wide range of natural-fiber solutions designed for performance and responsible sourcing.",
      image: u("photo-1523348837708-15d4a09cfac2", 1200),
    },
    {
      slug: "nettle",
      name: "Nettle",
      short: "High-strength natural fibers for yarns, textiles and technical applications.",
      description:
        "Nettle is explored for its naturally strong bast fibers, offering promising potential for yarns, textiles and selected technical applications. Canaveda studies nettle as part of a diversified natural-fiber platform.",
      image: u("photo-1441974231531-c6227db76b6e", 1200),
    },
    {
      slug: "banana",
      name: "Banana",
      short: "Banana-based fibers and blends for textiles, nonwovens and composite materials.",
      description:
        "Banana fiber presents an opportunity to valorize agricultural by-products into useful material inputs. Canaveda develops banana-based fibers and blends for textiles, nonwovens and composite material concepts.",
      image: u("photo-1464226184884-fa280b87c399", 1200),
    },
    {
      slug: "linen",
      name: "Linen",
      short: "Linen-based fiber blends and applications for refined, durable natural textiles.",
      description:
        "Linen, derived from flax, brings breathability, durability and a refined hand feel. Canaveda explores linen-based blends and applications to expand the performance and aesthetic range of natural-fiber materials.",
      image: u("photo-1558171813-4c088753af8f", 1200),
    },
    {
      slug: "other-natural-fibers",
      name: "Other Natural Fibers",
      short: "Expanding through fiber blending, material engineering and application-specific development.",
      description:
        "Beyond its core platforms, Canaveda investigates other regenerative natural fibers. Through blending, material engineering and application-specific development, the platform remains adaptable to new opportunities and partner needs.",
      image: u("photo-1470058869958-2a77ade41c02", 1200),
    },
  ],

  technologies: [
    {
      slug: "hemp-plastic",
      name: "Hemp Plastic",
      short: "Bio-based composite concepts for packaging, components and consumer products.",
      description:
        "Canaveda explores hemp-fiber reinforced bioplastic and composite concepts designed to reduce reliance on conventional fossil-based plastics. Our work focuses on fiber preparation, formulation, prototyping and application-specific material development in collaboration with partners.",
      features: [
        "Hemp-fiber reinforced bioplastic concepts",
        "Bio-based composite development",
        "Application-driven formulation approach",
        "Designed for prototyping and industrial collaboration",
      ],
      applications: ["Packaging", "Automotive components", "Consumer products", "Industrial parts"],
      researchContext:
        "Positioned as a materials R&D platform. Specific performance characteristics are validated per formulation and application through partner-led testing.",
      developmentStage: "In development",
      relatedProducts: ["hemp-plastic"],
      image: u("photo-1618221195710-dd6b41faaea6", 1200),
    },
    {
      slug: "hemp-leather",
      name: "Hemp Leather",
      short: "Natural-fiber leather alternatives for fashion, interiors and accessories.",
      description:
        "Canaveda develops hemp-based leather alternatives that combine natural fiber substrates with considered coating and finishing approaches. The platform targets durable, tactile materials suited for fashion, accessories, footwear and interior applications.",
      features: [
        "Hemp-based leather alternative concepts",
        "Coated and composite textile approaches",
        "Designed for tactile and durable applications",
        "Adaptable to brand and manufacturer requirements",
      ],
      applications: ["Bags", "Footwear", "Furniture", "Automotive interiors"],
      researchContext:
        "Developed as a material platform with formulations tailored to end-use requirements and partner specifications.",
      developmentStage: "In development",
      relatedProducts: ["hemp-leather"],
      image: u("photo-1529139574466-a303027c1d8b", 1200),
    },
    {
      slug: "hempcrete",
      name: "Hempcrete",
      short: "Hemp-lime building material concepts for healthier, lower-impact construction.",
      description:
        "Canaveda investigates hempcrete and hemp-lime material systems for construction applications. The platform explores blocks, panels, insulation and prefabricated elements that bring natural-fiber performance into the built environment.",
      features: [
        "Hemp and lime material systems",
        "Blocks, panels and insulation concepts",
        "Prefabricated construction exploration",
        "Acoustic and thermal application potential",
      ],
      applications: ["Construction", "Insulation", "Prefabricated panels", "Acoustic materials"],
      researchContext:
        "Explored as a construction materials platform. Suitability and compliance depend on local building standards and project requirements.",
      developmentStage: "In development",
      relatedProducts: ["hempcrete"],
      image: u("photo-1581091226825-a6a2a5aee158", 1200),
    },
    {
      slug: "yarn-fabrics",
      name: "Yarn & Fabrics",
      short: "Natural-fiber yarns and fabrics engineered for apparel and technical use.",
      description:
        "From fiber preparation to yarn and fabric development, Canaveda builds textile technology across hemp and blended natural fibers. We work on yarn formulations, woven and knitted constructions, and finishing approaches for diverse applications.",
      features: [
        "Hemp and blended natural-fiber yarns",
        "Woven and knitted fabric development",
        "Fiber treatment and finishing exploration",
        "Application-specific textile engineering",
      ],
      applications: ["Apparel", "Home textiles", "Technical textiles", "Accessories"],
      researchContext:
        "Core textile technology platform covering fiber processing, blending, yarn formulation and fabric development.",
      developmentStage: "In development",
      relatedProducts: ["hemp-yarn", "hemp-fabrics", "natural-fiber-blends"],
      image: u("photo-1620799139507-2a76f79a2f4d", 1200),
    },
    {
      slug: "nonwoven-materials",
      name: "Nonwoven Materials",
      short: "Fiber-based nonwovens for insulation, filtration and industrial uses.",
      description:
        "Canaveda develops natural-fiber nonwoven material concepts for industrial and consumer applications. The platform explores fiber selection, web formation and bonding approaches tailored to performance needs.",
      features: [
        "Natural-fiber nonwoven concepts",
        "Application-specific fiber selection",
        "Insulation and filtration potential",
        "Industrial and consumer use cases",
      ],
      applications: ["Insulation", "Automotive", "Filtration", "Packaging"],
      researchContext:
        "Developed in collaboration with industrial partners to match material structure to end-use requirements.",
      developmentStage: "In development",
      relatedProducts: ["nonwoven-materials"],
      image: u("photo-1486887396153-fa416526c108", 1200),
    },
    {
      slug: "food-ingredients",
      name: "Food & Ingredients",
      short: "Hemp-based food ingredients developed with a focus on quality and nutrition.",
      description:
        "Canaveda's food and nutrition platform explores hemp-based ingredients including hearts, oil, protein and flour. This vertical is developed separately to respect the distinct processing, quality and regulatory considerations of food.",
      features: [
        "Hemp hearts, oil, protein and flour",
        "Ingredient-focused development",
        "Quality and processing considerations",
        "Functional food potential",
      ],
      applications: ["Food & nutrition", "Functional foods", "Ingredient supply", "Consumer products"],
      researchContext:
        "Managed as a distinct vertical with attention to food-grade processing and applicable regulatory requirements.",
      developmentStage: "In development",
      relatedProducts: ["hemp-hearts", "hemp-oil", "hemp-protein"],
      image: u("photo-1608571423902-eed4a5ad8108", 1200),
    },
    {
      slug: "natural-fiber-composites",
      name: "Natural-Fiber Composites",
      short: "Engineered fiber composites for structural and lightweight applications.",
      description:
        "Canaveda explores natural-fiber composite systems that combine regenerative fibers with bio-based or conventional matrices. The goal is to create lightweight, functional materials for industrial partners across multiple sectors.",
      features: [
        "Fiber-reinforced composite concepts",
        "Lightweight material exploration",
        "Bio-based and hybrid matrix approaches",
        "Partner-led application development",
      ],
      applications: ["Automotive", "Furniture", "Construction", "Consumer goods"],
      researchContext:
        "An extension of the materials platform, linking fiber science with composite formulation and prototyping.",
      developmentStage: "In development",
      relatedProducts: ["hemp-plastic", "nonwoven-materials"],
      image: u("photo-1582719478250-c89cae4dc85b", 1200),
    },
    {
      slug: "hemp-yarn",
      name: "Hemp Yarn",
      short: "Core yarn technology for pure and blended natural-fiber textiles.",
      description:
        "Hemp yarn is a foundational Canaveda technology, covering fiber treatment, blending and spinning approaches. It enables a wide range of downstream fabrics and finished products across apparel and home textiles.",
      features: [
        "Pure and blended hemp yarn concepts",
        "Fiber treatment and spinning know-how",
        "Compatibility with natural-fiber blends",
        "Foundation for woven and knitted fabrics",
      ],
      applications: ["Apparel", "Home textiles", "Technical textiles", "Footwear"],
      researchContext:
        "A core textile capability supporting multiple downstream material and product pathways.",
      developmentStage: "In development",
      relatedProducts: ["hemp-yarn", "hemp-fabrics", "natural-fiber-blends"],
      image: u("photo-1501004318641-b39e6451bec6", 1200),
    },
  ],

  products: [
    {
      slug: "hemp-yarn",
      name: "Hemp Yarn",
      category: "Textiles",
      short: "Natural-fiber yarns developed for woven, knitted and technical textile applications.",
      description:
        "Canaveda hemp yarn is developed as a foundational textile input for apparel, home and technical applications. Our work explores fiber preparation, blending and spinning approaches to support consistent, application-ready yarn development with partners.",
      features: ["Pure and blended hemp options", "Developed for textile manufacturing workflows", "Supports woven and knitted constructions", "Application-driven development"],
      applications: ["Apparel", "Home textiles", "Technical textiles", "Accessories"],
      relatedTech: ["yarn-fabrics", "hemp-yarn"],
      featured: true,
      image: u("photo-1620799139507-2a76f79a2f4d", 1200),
    },
    {
      slug: "hemp-fabrics",
      name: "Hemp Fabrics",
      category: "Textiles",
      short: "Woven and knitted hemp fabrics designed for comfort, durability and natural character.",
      description:
        "Canaveda develops hemp and hemp-blend fabrics across woven and knitted constructions. From canvas and denim-style weaves to softer jersey concepts, our fabric platform is built to serve brands and manufacturers seeking natural-fiber alternatives.",
      features: ["Woven and knitted constructions", "Blend-friendly fabric platform", "Natural texture and hand feel", "Developed for apparel and home use"],
      applications: ["Apparel", "Home textiles", "Upholstery", "Bags"],
      relatedTech: ["yarn-fabrics"],
      featured: true,
      image: u("photo-1558171813-4c088753af8f", 1200),
    },
    {
      slug: "hemp-leather",
      name: "Hemp Leather",
      category: "Materials",
      short: "A hemp-based leather alternative for accessories, footwear and interiors.",
      description:
        "Canaveda hemp leather is a material concept that combines natural fiber substrates with considered finishing approaches. It is designed for brands exploring alternatives to conventional leather across fashion and interior applications.",
      features: ["Natural-fiber based material", "Designed for durable applications", "Suitable for fashion and interiors", "Developed with partner requirements in mind"],
      applications: ["Footwear", "Bags", "Furniture", "Automotive interiors"],
      relatedTech: ["hemp-leather"],
      featured: true,
      image: u("photo-1529139574466-a303027c1d8b", 1200),
    },
    {
      slug: "hemp-plastic",
      name: "Hemp Plastic",
      category: "Materials",
      short: "Bio-based hemp composite concepts for responsible product and packaging solutions.",
      description:
        "Canaveda explores hemp plastic as a bio-based composite platform for packaging, components and consumer products. Development focuses on formulation, prototyping and application fit in collaboration with industrial partners.",
      features: ["Hemp-fiber reinforced concepts", "Bio-based material direction", "Prototype-ready development", "Application-specific formulation"],
      applications: ["Packaging", "Consumer products", "Automotive components", "Industrial parts"],
      relatedTech: ["hemp-plastic", "natural-fiber-composites"],
      featured: true,
      image: u("photo-1618221195710-dd6b41faaea6", 1200),
    },
    {
      slug: "hempcrete",
      name: "Hempcrete",
      category: "Materials",
      short: "Natural hemp-lime material concepts for building and insulation applications.",
      description:
        "Canaveda hempcrete explores the use of hemp and lime systems for construction materials. The platform considers blocks, panels and insulation concepts that bring natural-fiber benefits into the built environment.",
      features: ["Hemp-lime material system", "Building and insulation concepts", "Panel and block exploration", "Natural-fiber construction direction"],
      applications: ["Construction", "Insulation", "Acoustic panels", "Prefabricated elements"],
      relatedTech: ["hempcrete"],
      featured: false,
      image: u("photo-1581091226825-a6a2a5aee158", 1200),
    },
    {
      slug: "nonwoven-materials",
      name: "Nonwoven Materials",
      category: "Materials",
      short: "Natural-fiber nonwovens for industrial, automotive and consumer applications.",
      description:
        "Canaveda nonwoven materials are developed from natural fibers for uses ranging from insulation and filtration to packaging and automotive interiors. Material structure is tailored to the needs of each application.",
      features: ["Natural-fiber web structures", "Application-specific development", "Industrial and consumer uses", "Blend and fiber flexibility"],
      applications: ["Automotive", "Insulation", "Filtration", "Packaging"],
      relatedTech: ["nonwoven-materials"],
      featured: false,
      image: u("photo-1486887396153-fa416526c108", 1200),
    },
    {
      slug: "hemp-hearts",
      name: "Hemp Hearts",
      category: "Food",
      short: "Nutritious hemp seed hearts developed as a natural food ingredient.",
      description:
        "Canaveda hemp hearts are part of our food and nutrition platform, offering a versatile ingredient derived from hemp seed. They are developed with attention to quality, handling and food-grade processing considerations.",
      features: ["Natural hemp seed ingredient", "Versatile food application", "Quality-focused handling", "Part of the food platform"],
      applications: ["Food products", "Functional foods", "Nutrition blends", "Ingredient supply"],
      relatedTech: ["food-ingredients"],
      featured: false,
      image: u("photo-1608571423902-eed4a5ad8108", 1200),
    },
    {
      slug: "hemp-oil",
      name: "Hemp Oil",
      category: "Food",
      short: "Hemp seed oil developed for food and ingredient applications.",
      description:
        "Canaveda hemp oil is derived from hemp seed and positioned for food and ingredient use. Development considers sourcing, processing and quality to support partner and product needs.",
      features: ["Hemp seed derived oil", "Food and ingredient focus", "Quality-conscious processing", "Developed for B2B supply"],
      applications: ["Food ingredients", "Nutrition products", "Functional foods", "Consumer products"],
      relatedTech: ["food-ingredients"],
      featured: false,
      image: u("photo-1470058869958-2a77ade41c02", 1200),
    },
    {
      slug: "hemp-protein",
      name: "Hemp Protein",
      category: "Food",
      short: "Plant-based hemp protein for nutrition and functional food development.",
      description:
        "Canaveda hemp protein supports the growing demand for plant-based nutrition. Developed within our food platform, it is intended for use in functional foods, nutrition products and ingredient formulations.",
      features: ["Plant-based protein ingredient", "Functional food potential", "Food-platform development", "B2B ingredient orientation"],
      applications: ["Nutrition products", "Functional foods", "Beverage blends", "Ingredient formulations"],
      relatedTech: ["food-ingredients"],
      featured: false,
      image: u("photo-1464226184884-fa280b87c399", 1200),
    },
    {
      slug: "natural-fiber-blends",
      name: "Natural Fiber Blends",
      category: "Textiles",
      short: "Engineered blends combining hemp with nettle, banana, linen and other fibers.",
      description:
        "Canaveda develops natural-fiber blends that combine the strengths of multiple regenerative fibers. By blending hemp with nettle, banana, linen and others, we create yarn and fabric options tailored to specific performance and aesthetic goals.",
      features: ["Multi-fiber blend development", "Tailored performance and hand feel", "Supports diverse applications", "Built on the natural-fiber platform"],
      applications: ["Apparel", "Home textiles", "Technical textiles", "Accessories"],
      relatedTech: ["yarn-fabrics", "hemp-yarn"],
      featured: false,
      image: u("photo-1441974231531-c6227db76b6e", 1200),
    },
    {
      slug: "finished-garments",
      name: "Finished Garments",
      category: "Finished Products",
      short: "Garment concepts showcasing Canaveda's natural-fiber textile platform.",
      description:
        "Canaveda supports the development of finished garments through its textile and material platforms. Working with brand and manufacturing partners, we help translate natural-fiber innovation into real-world apparel products.",
      features: ["Natural-fiber garment concepts", "Partner-led product development", "Showcases textile platform", "From fiber to finished product"],
      applications: ["Apparel", "Fashion", "Workwear", "Lifestyle"],
      relatedTech: ["yarn-fabrics", "hemp-yarn"],
      featured: false,
      image: u("photo-1529139574466-a303027c1d8b", 1200),
    },
    {
      slug: "home-lifestyle-products",
      name: "Home & Lifestyle Products",
      category: "Finished Products",
      short: "Natural-fiber products for home, living and everyday use.",
      description:
        "Canaveda's material and textile platforms extend into home and lifestyle products. From textiles to material-based goods, we collaborate with partners to bring natural-fiber solutions into everyday environments.",
      features: ["Home textile and material applications", "Natural aesthetic and function", "Partner-driven development", "Everyday natural-fiber solutions"],
      applications: ["Home textiles", "Interior goods", "Lifestyle accessories", "Decor"],
      relatedTech: ["yarn-fabrics", "hemp-leather", "natural-fiber-composites"],
      featured: false,
      image: u("photo-1618221195710-dd6b41faaea6", 1200),
    },
  ],

  applications: [
    {
      slug: "apparel",
      name: "Apparel",
      description: "Natural-fiber yarns and fabrics for comfortable, durable and responsible clothing.",
      materials: ["Hemp yarn", "Hemp fabrics", "Natural fiber blends", "Linen blends"],
      relatedTech: ["yarn-fabrics", "hemp-yarn"],
      uses: ["T-shirts and shirts", "Denim and bottoms", "Knitwear", "Workwear and uniforms"],
      image: u("photo-1529139574466-a303027c1d8b", 1200),
    },
    {
      slug: "home-textiles",
      name: "Home Textiles",
      description: "Textiles and materials that bring natural character into living spaces.",
      materials: ["Hemp fabrics", "Natural fiber blends", "Nonwoven materials"],
      relatedTech: ["yarn-fabrics", "nonwoven-materials"],
      uses: ["Upholstery", "Curtains and drapery", "Bedding", "Towels and linens"],
      image: u("photo-1618221195710-dd6b41faaea6", 1200),
    },
    {
      slug: "footwear",
      name: "Footwear",
      description: "Natural-fiber fabrics and leather alternatives for modern footwear concepts.",
      materials: ["Hemp leather", "Hemp fabrics", "Natural fiber blends"],
      relatedTech: ["hemp-leather", "yarn-fabrics"],
      uses: ["Uppers", "Lining", "Accessories", "Lifestyle footwear"],
      image: u("photo-1558171813-4c088753af8f", 1200),
    },
    {
      slug: "automotive",
      name: "Automotive",
      description: "Lightweight natural-fiber materials for interiors and component applications.",
      materials: ["Hemp composites", "Nonwoven materials", "Hemp leather"],
      relatedTech: ["natural-fiber-composites", "nonwoven-materials", "hemp-leather"],
      uses: ["Interior panels", "Trim and upholstery", "Insulation", "Composite components"],
      image: u("photo-1503376780353-7e6692767b70", 1200),
    },
    {
      slug: "construction",
      name: "Construction",
      description: "Hemp-based materials supporting healthier, lower-impact building systems.",
      materials: ["Hempcrete", "Hemp fiber insulation", "Natural-fiber composites"],
      relatedTech: ["hempcrete", "natural-fiber-composites"],
      uses: ["Blocks and panels", "Insulation", "Acoustic materials", "Prefabricated elements"],
      image: u("photo-1581091226825-a6a2a5aee158", 1200),
    },
    {
      slug: "packaging",
      name: "Packaging",
      description: "Bio-based material concepts for responsible packaging solutions.",
      materials: ["Hemp plastic", "Nonwoven materials", "Natural-fiber composites"],
      relatedTech: ["hemp-plastic", "nonwoven-materials"],
      uses: ["Protective packaging", "Molded components", "Inserts", "Consumer packaging"],
      image: u("photo-1608571423902-eed4a5ad8108", 1200),
    },
    {
      slug: "furniture",
      name: "Furniture",
      description: "Natural-fiber textiles and materials for durable, characterful furniture.",
      materials: ["Hemp fabrics", "Hemp leather", "Natural-fiber composites"],
      relatedTech: ["yarn-fabrics", "hemp-leather", "natural-fiber-composites"],
      uses: ["Upholstery", "Surface materials", "Composite parts", "Decor elements"],
      image: u("photo-1582719478250-c89cae4dc85b", 1200),
    },
    {
      slug: "food-nutrition",
      name: "Food & Nutrition",
      description: "Hemp-based ingredients for food, nutrition and functional product development.",
      materials: ["Hemp hearts", "Hemp oil", "Hemp protein", "Hemp flour"],
      relatedTech: ["food-ingredients"],
      uses: ["Functional foods", "Nutrition blends", "Ingredient supply", "Consumer food products"],
      image: u("photo-1441974231531-c6227db76b6e", 1200),
    },
  ],

  news: [
    {
      slug: "building-a-natural-fiber-platform",
      title: "Building a Natural-Fiber Platform for Next-Generation Materials",
      category: "Material Innovation",
      date: "2026-01-15",
      excerpt:
        "How a platform approach to hemp, nettle, banana and linen enables scalable material innovation across industries.",
      content: [
        "Canaveda approaches natural fibers as a platform, not a single-product story. By building research capabilities across hemp, nettle, banana, linen and other regenerative fibers, we create a foundation that can serve textiles, materials, food and beyond.",
        "This platform model allows learnings from one fiber or process to inform another, accelerating development while keeping sustainability and performance in balance.",
        "We work with partners to translate platform research into application-ready materials and products, adapting formulations and processes to real-world needs.",
      ],
      image: u("photo-1470058869958-2a77ade41c02", 1200),
    },
    {
      slug: "from-fiber-to-fabric",
      title: "From Fiber to Fabric: Rethinking Natural Textile Development",
      category: "Research Updates",
      date: "2026-02-10",
      excerpt:
        "A look at the journey from raw natural fiber to engineered yarns and fabrics ready for modern applications.",
      content: [
        "Textile development at Canaveda begins with understanding the fiber itself. Characterization, preparation and blending decisions shape the performance and feel of the final fabric.",
        "By combining fiber science with yarn and fabric development, we explore constructions that meet the needs of apparel, home and technical textile partners.",
        "Our approach is collaborative: we work alongside mills, brands and researchers to move from concept to workable textile solutions.",
      ],
      image: u("photo-1620799139507-2a76f79a2f4d", 1200),
    },
    {
      slug: "natural-materials-for-industry",
      title: "Natural Materials for Industry: Beyond Textiles",
      category: "Industry Developments",
      date: "2026-03-05",
      excerpt:
        "Why natural-fiber composites, nonwovens and bio-based materials are gaining momentum across industries.",
      content: [
        "Natural fibers are no longer limited to textiles. Composites, nonwovens and bio-based materials are opening new pathways in automotive, construction, packaging and furniture.",
        "Canaveda's materials platform explores how hemp and other regenerative fibers can be engineered into functional inputs for industrial applications.",
        "Progress in this space depends on partnership between material developers, manufacturers and brands willing to pilot and scale new solutions.",
      ],
      image: u("photo-1582719478250-c89cae4dc85b", 1200),
    },
    {
      slug: "hemp-food-ingredients-platform",
      title: "Why Food & Ingredients Deserve a Dedicated Platform",
      category: "Company Announcements",
      date: "2026-03-22",
      excerpt:
        "Canaveda treats food and nutrition as a distinct vertical with its own quality and processing considerations.",
      content: [
        "Food and nutrition require a different mindset from materials and textiles. Processing, quality and regulatory contexts shape every decision.",
        "Canaveda's food platform focuses on hemp-based ingredients such as hearts, oil and protein, developed with care for sourcing and handling.",
        "By keeping this vertical distinct, we ensure the right expertise and standards are applied at every stage.",
      ],
      image: u("photo-1608571423902-eed4a5ad8108", 1200),
    },
    {
      slug: "partnering-for-scale",
      title: "Partnering for Scale: From R&D to Commercialization",
      category: "Events & Partnerships",
      date: "2026-04-02",
      excerpt: "Commercializing natural-fiber innovation requires collaboration across the value chain.",
      content: [
        "Moving from lab to market takes more than a good material. It requires aligned partners across farming, processing, manufacturing and distribution.",
        "Canaveda's model is built around collaboration: we develop and validate, then work with partners to pilot, license and scale.",
        "This approach keeps the company focused on its core strength — natural-fiber R&D and IP — while enabling real-world impact.",
      ],
      image: u("photo-1521737711867-e3b97375f902", 1200),
    },
    {
      slug: "sustainability-through-regenerative-fibers",
      title: "Sustainability Through Regenerative Natural Fibers",
      category: "Sustainability Articles",
      date: "2026-04-18",
      excerpt:
        "Regenerative fibers offer a promising path toward more responsible material systems when developed with care.",
      content: [
        "Natural fibers like hemp, nettle, banana and linen have long been part of human material culture. Today, they offer renewed potential when combined with modern material science.",
        "At Canaveda, we view sustainability as a design constraint and an innovation driver — shaping how we source, process and develop materials.",
        "Real progress comes from measurable choices, transparent partnerships and applications that deliver genuine value.",
      ],
      image: u("photo-1464226184884-fa280b87c399", 1200),
    },
  ],
};
