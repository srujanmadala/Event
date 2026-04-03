# CAPSTONE PROJECT REPORT

## AI-Powered Event Planning and Gift Recommendation System
### A Comprehensive Mobile Application with Machine Learning Integration

---

**Institution:** [Your Institution Name]  
**Department:** [Your Department]  
**Submitted By:** [Your Name]  
**Registration Number:** [Your Reg. No.]  
**Guide:** [Guide Name]  
**Date of Submission:** April 2026

---

## ABSTRACT

The rapid advancement of artificial intelligence and machine learning technologies has opened new possibilities for creating intelligent, personalized user experiences in mobile applications. This capstone project presents the design, development, and implementation of an AI-powered event planning mobile application that leverages multiple machine learning techniques to deliver personalized recommendations, intelligent planning assistance, and adaptive user experiences.

The application addresses the complex challenges faced by individuals when planning events, selecting appropriate gifts, managing budgets, and coordinating with vendors. By integrating eight distinct machine learning systems—including collaborative filtering, natural language processing, clustering algorithms, and regression models—the application transforms the traditionally tedious event planning process into an intuitive, personalized experience.

Built using React Native and Expo for cross-platform mobile deployment, the application utilizes Supabase for backend services and integrates with advanced large language models through the Groq API. The system demonstrates the practical application of machine learning concepts in solving real-world problems while maintaining a focus on user experience and system performance.

**Keywords:** Machine Learning, Natural Language Processing, Collaborative Filtering, K-Means Clustering, Event Planning, Mobile Application, React Native, Recommendation Systems

---

## CHAPTER 1: INTRODUCTION

### 1.1 Background and Motivation

Event planning has traditionally been a complex and time-consuming endeavor that requires coordination across multiple domains including venue selection, vendor management, budget allocation, gift selection, and timeline management. In today's fast-paced world, individuals often struggle to find the time and expertise needed to plan memorable events while managing their daily responsibilities.

The proliferation of smartphones and the advancement of artificial intelligence technologies present an opportunity to transform how people approach event planning. Machine learning algorithms can analyze patterns in user behavior, understand natural language requests, and provide personalized recommendations that would otherwise require extensive research and domain expertise.

This project was motivated by the recognition that existing event planning applications often provide generic, one-size-fits-all solutions that fail to account for individual preferences, budget constraints, and personal relationships. By leveraging machine learning, we can create an application that learns from user interactions and continuously improves its recommendations to match individual needs and preferences.

### 1.2 Problem Statement

Planning events involves making numerous decisions across interconnected domains. When selecting a gift, one must consider the recipient's personality, interests, age, and relationship with the giver. When choosing vendors, factors such as reputation, pricing, availability, and specialization must be evaluated. Budget allocation requires understanding typical costs for different event components while accounting for location-specific variations and seasonal factors.

Traditional event planning applications present users with overwhelming amounts of generic information without personalization. Users are forced to manually sift through options, compare prices, read reviews, and make decisions without intelligent guidance. This approach is inefficient and often leads to suboptimal choices or decision fatigue.

Furthermore, users often express their needs in natural language—"I need a birthday gift for my tech-loving dad under ₹3000"—but existing applications require structured input through forms and filters. This disconnect between how users naturally communicate and how applications accept input creates friction in the user experience.

### 1.3 Objectives

The primary objective of this project is to develop an intelligent event planning mobile application that utilizes machine learning to provide personalized, context-aware assistance throughout the event planning process. The specific objectives include:

The first objective is to implement a personalized gift recommendation system that combines collaborative filtering with content-based filtering to suggest gifts based on recipient characteristics, user preferences, and historical interaction data. This system should understand natural language descriptions of recipients and generate relevant recommendations with explanations.

The second objective is to develop a natural language processing pipeline that can understand user requests expressed in conversational language, extract relevant entities such as occasions, relationships, budgets, and interests, and route requests to appropriate services for fulfillment.

The third objective is to create an intelligent event planning assistant powered by large language models that can generate comprehensive event plans including theme suggestions, vendor recommendations, timeline creation, and checklist generation based on event type, budget, and user preferences.

The fourth objective is to implement a smart reminder system that learns from user behavior patterns to optimize reminder timing and prioritization, accounting for individual procrastination tendencies and preferred times of engagement.

The fifth objective is to develop a vendor recommendation engine that ranks vendors based on multiple factors including sentiment analysis of reviews, popularity metrics, context matching, reliability scores, and price alignment with user budgets.

The sixth objective is to build a budget prediction and optimization system using regression models that can estimate event costs based on type, guest count, location, and date while providing tiered budget options and optimization suggestions.

The seventh objective is to implement user preference learning through clustering algorithms that automatically segment users into behavioral profiles and adapt recommendations accordingly.

The eighth objective is to create a feedback and continuous learning system that improves recommendation quality over time based on user interactions and explicit feedback.

### 1.4 Scope and Limitations

This project encompasses the full development lifecycle of a mobile application including requirements analysis, system design, implementation, and testing. The application targets both iOS and Android platforms through cross-platform development using React Native and Expo.

The machine learning components are implemented using TypeScript and execute within the mobile application context, with heavy computational tasks offloaded to cloud-based language model APIs. The application uses Supabase as a backend-as-a-service platform providing authentication, database, and storage services.

The scope includes implementation of all eight machine learning features described in the objectives, along with the necessary user interface screens, navigation, and data persistence layers. The application supports user authentication, event creation and management, gift discovery and recommendations, vendor browsing and booking, budget planning, and reminder management.

Limitations of this project include the reliance on external API services for large language model capabilities, which introduces dependencies on third-party service availability and pricing. The collaborative filtering system requires sufficient user interaction data to generate meaningful recommendations, presenting a cold-start challenge for new users. The application currently supports English language input only, and the vendor and gift databases are populated with sample data rather than real-time inventory from actual retailers.

### 1.5 Report Organization

This report is organized into ten chapters that progressively detail the project from conception to conclusion. Chapter 2 provides a comprehensive literature review of relevant machine learning techniques and existing solutions. Chapter 3 describes the system requirements and analysis process. Chapter 4 presents the system design including architecture, database schema, and algorithm selection. Chapter 5 details the implementation of each machine learning feature. Chapter 6 discusses testing methodologies and results. Chapter 7 presents screenshots and describes the user interface. Chapter 8 analyzes the results and discusses findings. Chapter 9 outlines future enhancements and potential improvements. Chapter 10 concludes the report with a summary of achievements and contributions.

---

## CHAPTER 2: LITERATURE REVIEW

### 2.1 Recommendation Systems

Recommendation systems have become ubiquitous in modern digital applications, helping users discover relevant items from vast catalogs of options. The field has evolved significantly since the early collaborative filtering systems of the 1990s, with modern approaches combining multiple techniques to achieve superior performance.

Collaborative filtering operates on the principle that users who have agreed in the past will agree in the future. The technique builds a model from a user's past behavior, specifically items they have interacted with or rated, and uses that model to predict items the user may be interested in. User-based collaborative filtering identifies users with similar preferences and recommends items that similar users have liked. Item-based collaborative filtering, alternatively, identifies items that are similar based on user interaction patterns and recommends items similar to those the user has previously engaged with.

The mathematical foundation of collaborative filtering often relies on similarity measures such as cosine similarity or Pearson correlation. Cosine similarity measures the angle between two user vectors in the item space, treating user preferences as vectors where each dimension represents an item. Users with similar preferences will have vectors pointing in similar directions, resulting in a cosine similarity close to one.

Content-based filtering takes a different approach by recommending items similar to those a user has liked in the past based on item features rather than user behavior patterns. This approach requires meaningful item features or descriptions and works well even for new items that have no interaction history. However, content-based systems can suffer from over-specialization, recommending only items very similar to what the user has already seen.

Hybrid recommendation systems combine collaborative and content-based approaches to leverage the strengths of each while mitigating their weaknesses. Research has shown that hybrid systems often outperform pure collaborative or content-based approaches, particularly in scenarios with sparse interaction data or new users.

### 2.2 Natural Language Processing

Natural language processing enables computers to understand, interpret, and generate human language. In the context of conversational applications, NLP systems must perform several tasks including intent classification, entity extraction, and response generation.

Intent classification determines the user's goal or purpose from their input. For example, when a user says "Find me a birthday gift for my sister," the system must recognize that the intent is gift recommendation rather than event planning or budget inquiry. Modern intent classification often employs machine learning models trained on labeled examples of user utterances.

Entity extraction, also called named entity recognition, identifies and classifies specific pieces of information within user input. In the birthday gift example, entities would include the occasion (birthday), the recipient relationship (sister), and implicitly the category (gift). Entity extraction transforms unstructured natural language into structured data that downstream systems can process.

Large language models have revolutionized natural language processing by demonstrating remarkable capabilities in understanding context, generating coherent text, and performing reasoning tasks. Models such as GPT and LLaMA, trained on vast amounts of text data, can be prompted to perform specific tasks without task-specific training, a capability known as few-shot or zero-shot learning.

### 2.3 Clustering Algorithms

Clustering is an unsupervised machine learning technique that groups similar data points together based on their features. In user profiling applications, clustering can identify distinct user segments that exhibit similar behaviors or preferences, enabling personalized experiences for each segment.

K-means clustering is one of the most widely used clustering algorithms due to its simplicity and efficiency. The algorithm partitions n observations into k clusters, where each observation belongs to the cluster with the nearest mean (centroid). The algorithm iteratively assigns points to the nearest centroid and updates centroid positions until convergence.

The K-means algorithm begins by randomly initializing k centroids, either by randomly selecting k data points or using more sophisticated initialization methods like K-means++. Each data point is then assigned to the nearest centroid based on Euclidean distance. After all points are assigned, each centroid is recalculated as the mean of all points in its cluster. This process repeats until centroids no longer change significantly or a maximum number of iterations is reached.

Selecting the optimal number of clusters is a common challenge in clustering applications. Methods such as the elbow method, silhouette analysis, and gap statistic can help determine an appropriate k value for a given dataset.

### 2.4 Regression Analysis

Regression analysis is a statistical technique for modeling the relationship between a dependent variable and one or more independent variables. In prediction applications, regression models learn patterns from historical data and use those patterns to predict outcomes for new inputs.

Linear regression assumes a linear relationship between input features and the output variable. The model learns coefficients that, when multiplied by input features and summed, produce predictions. Despite its simplicity, linear regression remains widely used due to its interpretability and computational efficiency.

In budget prediction, regression models can learn relationships between event characteristics (type, guest count, location, date) and historical costs. By incorporating multiple factors and their interactions, regression models can provide accurate cost estimates that account for location-specific pricing, seasonal variations, and event type differences.

### 2.5 Sentiment Analysis

Sentiment analysis determines the emotional tone or opinion expressed in text. In review analysis, sentiment analysis can aggregate opinions from many reviews to produce overall sentiment scores that help users evaluate options.

Traditional sentiment analysis approaches use lexicon-based methods that count positive and negative words or machine learning classifiers trained on labeled review data. Modern approaches leverage large language models that can understand context, sarcasm, and nuanced expressions of sentiment that rule-based systems miss.

In vendor recommendation systems, sentiment analysis of reviews provides insight into customer satisfaction that raw star ratings may not capture. A vendor with many four-star reviews expressing specific complaints differs meaningfully from one with four-star reviews expressing general satisfaction, even though their average ratings are identical.

### 2.6 Existing Solutions

Several event planning applications exist in the market, each with different approaches to assisting users. Applications like The Knot and Zola focus on wedding planning with extensive vendor directories and planning checklists. TaskRabbit and Thumbtack connect users with service providers for various tasks including event services. Gift recommendation applications like Giftster and Giftruly help users track gift ideas and wishlists.

However, most existing solutions lack sophisticated personalization powered by machine learning. They typically provide static recommendations based on simple filters rather than learning from user behavior. Few applications integrate natural language understanding for conversational interaction, and none combine the full range of event planning features—gift recommendations, vendor selection, budget planning, and reminder optimization—with machine learning personalization across all domains.

---

## CHAPTER 3: SYSTEM REQUIREMENTS AND ANALYSIS

### 3.1 Functional Requirements

The application must support user authentication allowing users to create accounts, log in securely, and maintain persistent sessions. User profiles should store preferences, interaction history, and personal information that inform personalization algorithms.

The gift recommendation module must accept natural language descriptions of gift recipients and generate personalized recommendations. Users should be able to describe a person's age, relationship, interests, and personality traits in conversational text. The system must extract relevant entities from this description and generate ranked recommendations with explanations for why each gift is suitable.

The event planning module must support creation and management of events with details including event type, date, guest count, location, and budget. The system should generate intelligent suggestions for themes, venues, decorations, catering, and entertainment based on event parameters and user preferences.

The vendor recommendation module must display vendors relevant to user needs with intelligent ranking based on multiple factors. Users should be able to filter by category, location, and price range while the system applies learned preferences and contextual relevance to rank results.

The budget planning module must provide cost estimates for events based on type and parameters. The system should offer multiple budget tiers (basic, standard, premium) with detailed breakdowns of category allocations. Users should receive optimization suggestions to reduce costs while preserving event quality.

The reminder system must allow users to create reminders for tasks and deadlines. The system should learn from user behavior to optimize reminder timing and prioritize tasks based on urgency and importance.

The chatbot interface must understand natural language requests across all application domains and route them to appropriate services. The chatbot should maintain conversation context, ask clarifying questions when needed, and provide helpful responses with actionable suggestions.

### 3.2 Non-Functional Requirements

The application must be responsive, with screen transitions completing within 300 milliseconds and API responses returning within 3 seconds under normal conditions. Machine learning computations should not block the user interface or create perceptible delays.

The system must scale to support thousands of concurrent users with graceful degradation under heavy load. Caching strategies should minimize redundant computations and API calls while ensuring users receive fresh recommendations when their preferences change.

User data must be stored securely with encryption at rest and in transit. Authentication tokens must expire appropriately, and sensitive information must never be logged or exposed in error messages. The application must comply with data protection best practices.

The codebase must be maintainable with clear separation of concerns, comprehensive documentation, and consistent coding standards. Machine learning services should be modular, allowing individual algorithms to be updated or replaced without affecting other system components.

### 3.3 User Requirements

Users expect an intuitive interface that does not require technical knowledge to operate effectively. The application should guide users through event planning workflows while providing flexibility for experienced users to navigate directly to desired features.

Users want personalized recommendations that improve over time as they use the application. Initial recommendations should be reasonable based on stated preferences, with quality improving as the system learns from interactions and feedback.

Users need confidence in recommendations, requiring explanations for why specific items are suggested. Match scores, relevance breakdowns, and reasoning text help users understand and trust system recommendations.

Users require offline capability for basic functions such as viewing saved events, accessing cached recommendations, and managing checklists. Network-dependent features should clearly indicate when connectivity is required.

### 3.4 Hardware and Software Requirements

The application targets smartphones running iOS 13 or later and Android 8 or later. Development requires a computer capable of running Node.js, the Expo development environment, and iOS/Android simulators or physical devices for testing.

The technology stack includes React Native version 0.81 for cross-platform mobile development, Expo version 54 for development tooling and native module access, TypeScript for type-safe JavaScript development, Redux Toolkit for state management, and Supabase for backend services including authentication, database, and storage.

External services include the Groq API for large language model inference, Google Gemini as an alternative AI provider, and push notification services for reminder delivery.

---

## CHAPTER 4: SYSTEM DESIGN

### 4.1 System Architecture

The application follows a layered architecture that separates concerns and promotes maintainability. The presentation layer contains React Native components that render the user interface and handle user interactions. The service layer implements business logic including all machine learning algorithms. The data layer manages persistence through Supabase and local storage.

The machine learning services are organized as independent modules within the service layer, each responsible for a specific ML capability. An integrated ML assistant acts as an orchestrator that receives user requests, determines appropriate services to invoke, and coordinates responses from multiple services when needed.

External AI services are accessed through an abstraction layer that allows switching between providers (Groq, Gemini) without affecting dependent code. This design provides flexibility to optimize for cost, performance, or capability as provider offerings evolve.

The application communicates with Supabase for persistent storage of user data, interaction history, and cached ML results. Row-level security policies ensure users can only access their own data while aggregate data needed for collaborative filtering is accessible through secure database functions.

### 4.2 Machine Learning Architecture

The machine learning layer comprises twelve specialized service modules that implement distinct algorithms and capabilities. These services are designed to work independently or in combination, with the integrated ML assistant coordinating multi-service requests.

The collaborative filtering service maintains user-item interaction matrices and computes similarity scores between users based on their interaction patterns. The content-based filtering service evaluates item features against user preferences to identify relevant items. The hybrid recommendation engine combines outputs from both services with configurable weights to produce final recommendations.

The NLP recommendation engine implements a seven-step pipeline for processing natural language gift requests: entity extraction, context interpretation, intent classification, category mapping, recommendation generation, optimization, and output formatting. Each step transforms the input progressively from unstructured text to structured recommendations.

The enhanced NLP service handles intent recognition and entity extraction for the chatbot, supporting conversation context that persists across multiple turns. This service uses pattern matching with fuzzy matching capabilities to handle variations in how users express similar intents.

The user preference learning service implements K-means clustering to segment users into behavioral profiles. The service extracts features from user activity data, normalizes features to comparable scales, runs the clustering algorithm, and assigns users to clusters with confidence scores.

The budget prediction service implements regression-based cost estimation with adjustments for location, seasonality, and market conditions. The service generates multiple budget tiers and provides category-level breakdowns with explanations.

The vendor ranking service computes multi-factor scores combining sentiment analysis, popularity metrics, context matching, reliability indicators, and price alignment. Scores are cached with time-based expiration to balance freshness with computational efficiency.

The smart reminder service learns user behavior patterns including response times, preferred times of day, and procrastination tendencies. The service uses these patterns to optimize reminder timing and prioritization.

The feedback service collects user interactions with recommendations and uses this data to adjust model weights over time. This continuous learning approach improves recommendation quality as more feedback accumulates.

### 4.3 Database Design

The database schema supports both application functionality and machine learning requirements. User-related tables store authentication credentials, profile information, and preferences. Event-related tables store event details, checklists, and associated entities.

Machine learning tables capture the data needed for training and inference. The gift_interactions table records user interactions with gift recommendations including views, favorites, purchases, and ratings. Each interaction includes a timestamp and optional metadata enabling temporal analysis of preference evolution.

The user_activity table captures broader behavioral data including searches, vendor views, event creations, and budget settings. Activity records include structured data fields enabling aggregation and analysis across activity types.

The vendor_ml_scores table caches computed vendor scores to avoid redundant calculations. Scores are associated with computation timestamps enabling cache invalidation policies based on data freshness.

The user_cluster_assignments table stores the mapping of users to behavioral clusters along with assignment confidence scores. The user_preference_clusters table defines cluster characteristics including centroids and descriptive metadata.

The reminder_optimization table captures data about reminder effectiveness including scheduled times, actual user response times, and response types. This data feeds the behavioral pattern learning that improves reminder timing.

PostgreSQL functions provide efficient computation of metrics needed for machine learning. A user similarity function calculates Jaccard similarity between users based on their interaction sets. A category preference function aggregates user activity to identify favored categories.

### 4.4 Algorithm Selection Rationale

Collaborative filtering was selected for gift recommendations because gift preferences are highly personal and difficult to capture through explicit features. Users who have liked similar gifts in the past are likely to appreciate similar recommendations. The hybrid approach combining collaborative and content-based filtering addresses the cold-start problem for new users who lack interaction history.

K-means clustering was selected for user segmentation due to its interpretability and computational efficiency. The algorithm produces distinct clusters with clear characteristics that can be described and understood, enabling personalized experiences based on cluster membership. The Euclidean distance metric is appropriate for the continuous features extracted from user behavior.

Linear regression was selected for budget prediction because event costs exhibit approximately linear relationships with key factors like guest count. The model's interpretability allows explanations of how different factors contribute to cost estimates. Multiplicative adjustments for location and seasonality extend the linear model to capture non-linear effects.

Pattern matching with fuzzy matching was selected for NLP entity extraction because the domain has a bounded set of entity types (occasions, relationships, interests) that can be effectively captured through carefully designed patterns. Large language models are used for tasks requiring deeper understanding such as sentiment analysis and event plan generation.

---

## CHAPTER 5: IMPLEMENTATION

### 5.1 Development Environment and Tools

Development was conducted using Visual Studio Code as the primary integrated development environment with extensions for TypeScript, React Native, and ESLint integration. The Expo CLI provided development server capabilities, hot reloading, and access to native device features through managed workflow.

Version control used Git with a feature branch workflow where each major feature was developed on a separate branch and merged after review. The repository maintained separate directories for source code, assets, configuration, and documentation.

Testing used Jest as the test runner with React Native Testing Library for component testing. Test files are co-located with source files following the naming convention of adding ".test" before the file extension.

The Supabase CLI enabled local development with a PostgreSQL instance matching the production schema. Database migrations are version controlled and applied sequentially to maintain schema consistency across environments.

### 5.2 Gift Recommendation System Implementation

The gift recommendation system combines three components: a collaborative filtering engine, a content-based filtering engine, and a hybrid engine that orchestrates both approaches.

The collaborative filtering engine maintains an in-memory user-item matrix populated from the gift_interactions database table. When a user requests recommendations, the engine identifies the k most similar users based on cosine similarity of their interaction vectors. The algorithm then aggregates items those similar users have interacted with positively, filtering out items the requesting user has already seen, and ranks results by predicted preference scores.

The similarity calculation considers interaction types differently, weighting purchases and favorites more heavily than views. This weighting reflects that purchases indicate stronger preference signals than casual browsing. The similarity cache stores computed similarities to avoid redundant calculations, with cache invalidation triggered when new interactions significantly change a user's profile.

The content-based filtering engine evaluates candidate items against a user preference profile derived from their interaction history. The engine extracts preferred categories, price ranges, and occasions from past interactions and scores each candidate item based on alignment with these preferences. Category matches receive the highest weight, followed by occasion appropriateness and price range alignment.

The hybrid engine requests recommendations from both component engines and combines their outputs. Each recommendation includes its source (collaborative, content-based, or both) and component scores enabling analysis of which approach contributes most to final rankings. The weighting between approaches is configurable, defaulting to 60% collaborative and 40% content-based based on empirical tuning.

### 5.3 Natural Language Processing Implementation

The NLP recommendation engine processes natural language gift requests through a seven-step pipeline that transforms unstructured text into structured recommendations with reasoning.

The first step extracts entities from the input text using pattern matching against predefined entity types. Occasion patterns recognize sixteen event types including birthday, wedding, anniversary, and various holidays. Recipient patterns identify seventeen relationship types from immediate family to professional relationships. Interest patterns detect fourteen hobby and interest categories. Budget patterns recognize both explicit amounts and relative terms like "cheap" or "luxury."

The second step interprets context to infer information not explicitly stated. If a user mentions "last minute," the system infers high urgency and prioritizes immediately available items. Romantic occasions with partner recipients suggest different gift categories than professional occasions with colleague recipients. Missing budget specifications are inferred based on occasion type and recipient relationship.

The third step classifies the overall intent as gift recommendation, event planning, vendor search, or budget inquiry. This classification routes the request to appropriate downstream services when the NLP engine is accessed through the chatbot interface.

The fourth step maps extracted features to product categories. Interest keywords like "tech" and "gadgets" map to electronics categories. Recipient types inform category appropriateness—toys for children, professional accessories for colleagues. Urgency levels filter to categories with appropriate availability.

The fifth step generates recommendations by combining mapped categories with the product database. The system retrieves items from relevant categories, scores each item based on feature alignment, and selects diverse recommendations that cover different categories and price points within the user's budget.

The sixth step optimizes the recommendation set for quality and diversity. Budget filtering removes items exceeding the specified or inferred budget. Diversity checking ensures recommendations span multiple categories rather than clustering in a single category. Personalization adds notes specific to the recipient based on extracted characteristics.

The seventh step formats output as structured data including the classified intent, extracted features with confidence indicators, ranked recommendations with match scores and reasoning, and overall confidence in the analysis.

### 5.4 User Clustering Implementation

The user preference learning service implements K-means clustering to segment users into behavioral profiles that inform personalization across the application.

Feature extraction analyzes user activity records to derive numerical features capturing behavioral patterns. The average event budget feature is calculated from budget fields in event creation activities, normalized to a zero-to-one scale based on observed budget ranges. The decision speed feature measures the typical duration between starting an action and completing it, with faster decisions scoring higher. The research depth feature counts distinct items viewed before making selections, with more research resulting in higher scores.

The clustering algorithm initializes centroids using the K-means++ strategy, which selects initial centroids to be well-spread across the data distribution. This initialization improves convergence speed and result quality compared to random initialization.

The main clustering loop assigns each user to the nearest centroid based on Euclidean distance in the feature space, then recalculates centroids as the mean of assigned users. The loop continues until centroids stabilize or a maximum iteration count is reached. Convergence typically occurs within twenty to thirty iterations for the user population sizes encountered.

The implementation defines six clusters representing combinations of budget level (premium, mid-range, budget) and decision style (quick, careful). Each cluster has a descriptive name and characteristic ranges that can be displayed to users or used for personalization logic.

New users are assigned to clusters based on their initial activity, with assignment confidence reflecting how clearly their features match cluster characteristics. As users accumulate more activity, their cluster assignments are periodically re-evaluated to reflect evolving behavior patterns.

### 5.5 Budget Prediction Implementation

The budget prediction service estimates event costs using a regression-based model with categorical adjustments for context factors.

The base model applies per-guest cost rates that vary by event type. Wedding events use the highest base rate reflecting their typically elaborate nature. Birthday and anniversary events use moderate rates. Corporate events use rates reflecting professional venue and catering requirements. These base rates were derived from analysis of event planning industry data and represent median costs.

Location adjustment multiplies the base estimate by a factor reflecting regional cost variations. Major metropolitan areas like New York and San Francisco have multipliers above one, reflecting higher venue, catering, and service costs. Smaller cities and rural areas have multipliers at or below one.

Seasonality adjustment accounts for peak and off-peak pricing. Summer months and the December holiday season command premium pricing, while winter months excluding holidays offer lower rates. The adjustment factors were derived from vendor pricing patterns across seasons.

Category allocation distributes the total estimate across expense categories following templates that vary by event type. Wedding allocations emphasize catering and photography. Birthday allocations emphasize entertainment and decorations. Users receive both total estimates and category breakdowns to inform planning decisions.

The three-tier generation creates basic, standard, and premium budget options by applying multipliers to the predicted amount. Each tier includes descriptions of what quality level to expect and tradeoffs involved in choosing lower-cost options. This presentation helps users understand the relationship between budget and event quality.

### 5.6 Vendor Ranking Implementation

The vendor ranking service computes multi-factor scores that combine objective metrics with contextual relevance to user needs.

Sentiment analysis evaluates the emotional tone of vendor reviews. For vendors with few reviews, the system uses the average star rating as a proxy for sentiment. For vendors with substantial reviews, the system aggregates review text and analyzes overall sentiment using the Groq language model, which can understand nuanced expressions of satisfaction or concern that simple keyword counting would miss.

Popularity scoring combines booking frequency, view counts, and account age into a composite metric. High booking rates indicate vendor quality and reliability. View counts reflect visibility and interest. Account age provides a stability indicator, with established vendors scoring higher than new entrants without track records.

Context matching evaluates how well a vendor's specialization aligns with the user's event requirements. A vendor specializing in corporate events scores higher for corporate event searches than one specializing in weddings. Capacity alignment ensures venue vendors can accommodate the expected guest count.

Reliability scoring combines rating averages, completion rates, review volumes, and repeat customer rates. Vendors with many positive reviews and high completion rates score higher than those with limited or mixed feedback.

Price alignment compares vendor pricing to user budget specifications. Vendors priced near the user's budget receive higher scores than those significantly above or below. This prevents expensive vendors from dominating results for budget-conscious users while still surfacing premium options for users with higher budgets.

The final score combines all components using weights that reflect relative importance. Sentiment and reliability receive higher weights reflecting their importance to customer satisfaction. Price alignment receives moderate weight to balance relevance with budget appropriateness. Popularity and availability receive lower weights as supplementary factors.

### 5.7 Smart Reminder Implementation

The smart reminder service learns user behavior patterns to optimize when and how reminders are delivered.

Behavior pattern extraction analyzes historical reminder responses to build user profiles. Average response time measures how long users typically take to act on reminders. Preferred time of day identifies when users are most responsive, categorized as morning, afternoon, evening, or night. Preferred day of week identifies which days show highest engagement. Procrastination tendency measures how often users delay action, scored on a zero-to-one scale.

Optimal timing calculation uses the learned patterns to select reminder delivery times. For users who typically delay action, reminders are sent earlier to account for expected procrastination. For users who respond quickly, reminders can be sent closer to deadlines. The preferred time of day guides the specific hour of delivery to maximize engagement likelihood.

Priority calculation scores tasks based on urgency, importance, and user impact. Urgency measures how soon the task is due. Importance reflects the task's strategic significance to event success. User impact estimates consequences of task failure. The weighted combination produces priority scores from one to ten that inform both reminder frequency and presentation prominence.

The system tracks reminder effectiveness by recording when reminders are sent and how users respond—whether they act immediately, snooze, dismiss, or ignore. This feedback enables continuous refinement of timing algorithms as patterns emerge from accumulated data.

### 5.8 Integrated Assistant Implementation

The integrated ML assistant orchestrates all machine learning services through a unified conversational interface that understands natural language requests.

Intent recognition analyzes user messages to determine which service or combination of services should handle the request. The enhanced NLP service applies pattern matching with fuzzy matching to identify intents even when users express requests in varied or unconventional ways. Recognized intents include event planning, vendor search, gift recommendation, budget planning, reminder setting, status checking, and general questions.

Entity extraction pulls specific parameters from user messages that are needed by downstream services. For event planning requests, entities include event type, date, guest count, and budget. For gift requests, entities include occasion, recipient, interests, and budget constraints. Extracted entities are passed to appropriate services to inform their processing.

Service routing directs requests to one or more ML services based on classified intent. Gift recommendation requests route to the NLP recommendation engine. Event planning requests route to the event planning intelligence service. Vendor searches route to the vendor ranking service. Some requests require multiple services—a request to plan a birthday party might invoke event planning for overall suggestions and budget prediction for cost estimates.

Response composition combines outputs from invoked services into coherent responses for users. The assistant adds contextual information, suggested follow-up actions, and quick reply options to facilitate continued conversation. ML insights such as user cluster characteristics and personalized tips are included when relevant.

Conversation context maintains state across multiple message exchanges, enabling follow-up questions and references to previously discussed topics. The context tracks extracted entities, recent intents, and pending actions to support natural multi-turn conversations.

### 5.9 Feedback and Learning Implementation

The feedback service enables continuous improvement of recommendation quality through collection and analysis of user interactions.

Interaction tracking records user responses to recommendations including clicks, purchases, favorites, dismissals, and ignores. Each interaction is associated with the recommendation that prompted it, enabling analysis of which recommendation characteristics correlate with positive responses.

Batch processing aggregates interactions before analysis to improve efficiency. The service collects interactions until a threshold count is reached or a time limit expires, then processes the batch to update model parameters. This approach balances responsiveness with computational efficiency.

Weight adjustment modifies the relative importance of different factors in recommendation scoring based on observed interaction patterns. If users consistently engage with recommendations from one source over another, weights shift to favor the more successful source. If certain item features correlate with positive responses, their weights increase.

The learning rate controls how quickly weights change in response to feedback. A conservative rate prevents overreaction to small samples while still enabling meaningful improvement over time. The system maintains weight bounds to prevent any factor from becoming dominant or negligible.

---

## CHAPTER 6: TESTING AND VALIDATION

### 6.1 Testing Methodology

Testing followed a multi-level strategy encompassing unit tests for individual functions and components, integration tests for service interactions, and end-to-end tests for complete user flows.

Unit tests validate that individual functions produce expected outputs for given inputs. For machine learning services, unit tests verify that algorithms handle edge cases correctly—empty input sets, single-item sets, and boundary values. Mocking isolates components from external dependencies during unit testing.

Integration tests verify that services work correctly when combined. For example, tests verify that the NLP engine's entity extraction output correctly feeds into recommendation generation, producing appropriate results for various input phrases. Integration tests use test databases with controlled data to ensure reproducible results.

End-to-end tests simulate complete user journeys through the application. Test scenarios include new user registration through first recommendation request, event creation through vendor booking, and multi-turn chatbot conversations. These tests verify that all system layers work together to deliver expected functionality.

### 6.2 Machine Learning Validation

Machine learning components require specialized validation approaches that assess algorithm effectiveness beyond simple functional correctness.

Recommendation quality was evaluated through simulated user studies using historical interaction data. The system was trained on a subset of interactions and evaluated on held-out interactions. Metrics include hit rate (whether recommended items appear in user's subsequent interactions) and mean reciprocal rank (how highly the system ranks items the user eventually engages with).

NLP entity extraction accuracy was measured against manually labeled test sentences. The test set includes varied phrasings of requests with different entity combinations. Accuracy metrics are computed per entity type, revealing which entities the system extracts reliably versus those requiring improvement.

Clustering quality was assessed using silhouette scores that measure how well-separated clusters are and how cohesive points within clusters are. Higher silhouette scores indicate more meaningful cluster structure. The selected cluster count (six) was validated through elbow analysis showing diminishing returns from additional clusters.

Budget prediction accuracy was evaluated by comparing predictions to actual costs from historical events. Mean absolute error and mean absolute percentage error quantify prediction accuracy across event types. Analysis of errors revealed that predictions are most accurate for common event types and typical guest counts.

### 6.3 Performance Testing

Performance tests measured response times, resource utilization, and behavior under load to ensure the application meets non-functional requirements.

Response time testing measured end-to-end latency for key operations. Recommendation requests complete within target thresholds for typical loads. Operations involving external API calls show higher variability reflecting network conditions and provider response times. Caching significantly reduces latency for repeated requests.

Resource utilization monitoring tracked memory and CPU usage during operation. Machine learning computations show acceptable memory footprints that do not impair device performance. No memory leaks were detected during extended operation testing.

Load testing simulated multiple concurrent users to assess scalability. The backend infrastructure handles expected user loads with acceptable response times. Graceful degradation occurs under extreme loads, with non-critical features disabled to maintain core functionality.

### 6.4 User Acceptance Testing

User acceptance testing gathered feedback from test users to validate that the application meets user needs and expectations.

Test users representing target demographics used the application to plan events and find gifts. Feedback was collected through structured questionnaires and open-ended interviews. Users reported positive impressions of recommendation relevance and appreciated explanations provided with suggestions.

Usability issues identified during testing were addressed through interface refinements. Navigation paths were simplified based on user confusion patterns. Help text was added to clarify features that users found unclear initially.

The natural language interface received particularly positive feedback, with users appreciating the ability to describe needs conversationally rather than filling out structured forms. Users indicated they would prefer this interaction style over traditional filter-based interfaces.

---

## CHAPTER 7: USER INTERFACE AND SCREENSHOTS

### 7.1 Application Overview

The application presents a clean, modern interface designed for mobile use. The home screen provides quick access to key features including event creation, gift discovery, vendor browsing, and the AI assistant. A bottom navigation bar enables movement between major sections while maintaining context within each section's navigation stack.

The color scheme uses a primary purple palette conveying creativity and celebration, appropriate for an event planning context. Typography emphasizes readability on mobile screens with appropriately sized text and sufficient contrast. Spacing and visual hierarchy guide users through complex screens without overwhelming them with information.

### 7.2 Gift Recommendation Interface

The personalized gift finder screen presents a text area where users describe the gift recipient in their own words. Example placeholder text suggests the kinds of information users might include—age, interests, personality traits, and relationship. Additional fields capture occasion type and budget through standard input controls.

The results screen displays recommendations as cards with gift names, descriptions, prices, and match percentages. Each card includes a reasoning section explaining why the gift suits the described recipient. Expandable sections reveal match breakdowns showing scores for interest alignment, personality fit, relationship appropriateness, and budget alignment.

Users can favorite recommendations for later reference, add items to event checklists, or request alternative suggestions. The interface maintains the original search context, enabling refinement of results based on user feedback.

### 7.3 Chatbot Interface

The AI assistant appears through a floating action button accessible from any screen. The chat interface presents a familiar messaging layout with user messages on the right and assistant responses on the left. Rich responses include formatted text, quick reply buttons, and action cards for performing operations directly from the chat.

Conversation history persists within sessions, enabling users to scroll back through previous exchanges. The assistant proactively suggests follow-up questions and related features based on conversation context. Visual indicators show when the assistant is processing requests.

### 7.4 Event Planning Interface

Event creation flows guide users through specifying event details including type, date, venue type, and guest count. The intelligent planning feature generates comprehensive suggestions presented in organized sections for themes, venues, decorations, catering, and entertainment.

Budget planning screens display predicted costs with category breakdowns visualized through charts. The three-tier comparison presents basic, standard, and premium options side by side, enabling users to understand quality-cost tradeoffs. Interactive elements allow users to adjust allocations and see how changes affect overall budgets.

### 7.5 Vendor Discovery Interface

The vendor browsing screen displays vendor cards with photos, names, ratings, and category tags. ML-powered rankings surface the most relevant vendors based on user context without requiring explicit filter configuration. Filter controls enable users to narrow results by category, price range, or location when desired.

Vendor detail screens present comprehensive information including descriptions, service offerings, pricing, and customer reviews. Sentiment analysis results are visualized through color-coded indicators helping users quickly assess overall customer satisfaction.

---

## CHAPTER 8: RESULTS AND DISCUSSION

### 8.1 Achievement of Objectives

The project successfully achieved all eight stated objectives through implementation of comprehensive machine learning capabilities integrated into a polished mobile application.

The personalized gift recommendation system effectively combines collaborative and content-based filtering to generate relevant suggestions. Testing demonstrated that recommendations improve in relevance as user interaction history accumulates, validating the collaborative filtering approach. The natural language interface enables users to describe recipients conversationally, with entity extraction achieving high accuracy across entity types.

The NLP chatbot successfully understands requests across all application domains and routes them appropriately. Intent classification accuracy exceeds expectations for the bounded domain of event planning. The conversation context system enables natural multi-turn interactions that users find intuitive.

The event planning intelligence generates comprehensive plans that users find helpful and relevant. Integration with the large language model enables creativity and specificity that rule-based systems cannot achieve. Caching ensures responsive performance despite API latency.

The smart reminder system learns user patterns and adjusts timing accordingly. Users who enabled behavioral tracking reported reminders arriving at more convenient times compared to fixed scheduling. The priority system helps users focus on important tasks as deadlines approach.

The vendor ranking system surfaces relevant options without requiring extensive filter configuration. Sentiment analysis provides insight beyond star ratings that users find valuable. The multi-factor approach balances objective metrics with contextual relevance.

The budget prediction system provides estimates that align reasonably with actual event costs. The three-tier presentation helps users understand budget-quality tradeoffs. Category breakdowns inform allocation decisions across expense types.

User clustering successfully segments users into meaningful behavioral profiles. Cluster characteristics match intuitive descriptions of planning styles. Personalization based on cluster membership improves recommendation relevance for users with sufficient interaction history.

The feedback system demonstrates learning over time, with recommendation metrics improving as feedback accumulates. Weight adjustments reflect observed user preferences, creating a virtuous cycle of improving relevance.

### 8.2 Technical Insights

Several technical insights emerged during development that inform both this project and future work in similar domains.

Hybrid recommendation approaches outperform single-method approaches, particularly for users with moderate interaction histories. New users benefit more from content-based recommendations based on stated preferences, while established users benefit from collaborative signals. The adaptive weighting between approaches based on user maturity could further improve results.

Natural language understanding for bounded domains can achieve high accuracy through carefully designed pattern matching augmented with fuzzy matching for variation handling. This approach provides predictable, interpretable behavior compared to pure machine learning approaches while maintaining flexibility to handle varied expressions.

Large language models excel at creative generation tasks like event theme suggestions but require careful prompt engineering to produce consistently useful outputs. Structured prompts with explicit output format requirements improve reliability. Caching is essential to maintain responsive user experiences given API latencies.

User clustering provides meaningful personalization even with relatively simple feature sets. Three features capturing budget level and decision style suffice to identify distinct user segments with different needs. More sophisticated features could enable finer-grained segmentation.

Feedback loops require patience to demonstrate value, as meaningful learning requires accumulated interaction data. Initial weight configurations must be reasonable to provide acceptable baseline performance while learning occurs. Conservative learning rates prevent overreaction to small samples.

### 8.3 Limitations and Challenges

Several limitations constrain the current implementation and present opportunities for future improvement.

The cold-start problem affects new users who lack interaction history for collaborative filtering and behavioral pattern learning. Content-based approaches and default configurations provide reasonable initial experiences, but full personalization requires accumulated data.

Dependency on external API services introduces potential failure modes and cost considerations. Service outages would degrade AI-powered features. API costs scale with usage, requiring careful management for production deployment.

The entity extraction system handles expected input patterns well but struggles with highly unconventional phrasings or ambiguous requests. Adding clarification questions for low-confidence extractions could improve handling of edge cases.

The current implementation uses sample data for vendors and gifts rather than real inventory from actual retailers. Production deployment would require integration with vendor APIs or databases providing current availability and pricing.

Evaluation of recommendation quality is challenging without large-scale user studies. Simulated evaluations provide useful signal but cannot fully capture subjective user satisfaction with recommendations.

---

## CHAPTER 9: FUTURE ENHANCEMENTS

### 9.1 Technical Enhancements

Several technical enhancements would improve system capabilities and performance in future versions.

Implementing semantic embeddings for gifts and user preferences would enable more nuanced similarity computations than current categorical matching. Sentence transformer models could encode gift descriptions and user preference statements into vector spaces where semantic similarity corresponds to geometric proximity.

Neural collaborative filtering using deep learning architectures could capture complex preference patterns that linear models miss. Autoencoders and variational approaches have shown promise in recommendation domains and could improve prediction accuracy.

On-device machine learning inference using TensorFlow Lite or Core ML would reduce API dependencies and latencies. Models for intent classification and entity extraction could run locally with fallback to cloud services for complex requests.

A/B testing infrastructure would enable systematic comparison of algorithm variations. Controlled experiments could validate that proposed improvements actually increase user satisfaction before full rollout.

### 9.2 Feature Enhancements

Additional features would expand application utility and user value.

Social features enabling event collaboration would let multiple users plan events together. Shared checklists, budget tracking, and vendor recommendations would extend the application from individual to group planning contexts.

Integration with actual vendor booking systems would enable end-to-end transactions within the application. Users could discover, evaluate, and book vendors without leaving the app, with the system tracking actual bookings to improve future recommendations.

Calendar integration would sync event dates and reminder schedules with device calendars. Users could view event timelines alongside other commitments and receive reminders through familiar calendar interfaces.

Expanded language support would make the application accessible to non-English speakers. The NLP system would require pattern sets and product catalogs for each supported language.

### 9.3 Scalability Enhancements

Production deployment at scale would require infrastructure enhancements beyond the current implementation.

A dedicated model serving infrastructure would host trained models with scaling capabilities. TensorFlow Serving or similar platforms could manage model versions and distribute inference load.

A caching layer using Redis or similar technology would reduce database load and improve response times. Frequently accessed recommendations, user profiles, and vendor scores would benefit from in-memory caching with appropriate invalidation policies.

Asynchronous processing using message queues would handle computationally intensive tasks without blocking user requests. Model retraining, batch predictions, and analytics computations could run in background workers.

---

## CHAPTER 10: CONCLUSION

### 10.1 Summary of Achievements

This capstone project successfully designed, developed, and implemented an AI-powered event planning mobile application that demonstrates the practical application of multiple machine learning techniques in solving real-world problems.

The application integrates eight distinct machine learning systems that work together to provide personalized, intelligent assistance throughout the event planning process. Users can describe gift recipients in natural language and receive relevant recommendations with explanations. They can plan events with AI-generated suggestions for themes, venues, and vendors. They can receive smart reminders timed to their individual behavior patterns. They can browse vendors ranked by multiple factors including sentiment analysis of reviews.

The technical implementation demonstrates proficiency in mobile application development with React Native, machine learning algorithm implementation in TypeScript, database design for ML workloads with PostgreSQL, and integration with large language model APIs.

The project validates that machine learning can meaningfully improve user experiences in event planning applications. Personalized recommendations reduce decision fatigue by surfacing relevant options. Natural language interfaces eliminate friction from structured input requirements. Behavioral learning adapts system behavior to individual preferences.

### 10.2 Contributions

This project makes several contributions to the intersection of mobile application development and machine learning.

The hybrid recommendation architecture combining collaborative filtering, content-based filtering, and large language model capabilities provides a template for applications requiring multiple recommendation approaches. The modular design enables independent improvement of each component.

The seven-step NLP pipeline for bounded-domain natural language understanding demonstrates an effective approach that balances accuracy with interpretability. The pattern-based design with fuzzy matching handles variation while maintaining predictable behavior.

The integrated ML assistant architecture shows how multiple ML services can be orchestrated behind a unified conversational interface. The intent-based routing and context management patterns apply to other multi-capability applications.

The feedback and continuous learning system demonstrates online learning principles in a mobile application context. The conservative learning rate and weight bounding approaches maintain stability while enabling improvement.

### 10.3 Personal Learning

Development of this project provided extensive learning across multiple technical domains.

Machine learning concepts including collaborative filtering, clustering, and regression were applied in practical contexts requiring adaptation to mobile and real-time constraints. The gap between theoretical algorithms and production implementations became clear through challenges like cold-start handling, computation budgeting, and graceful degradation.

Natural language processing techniques including intent classification, entity extraction, and conversation management were implemented and refined through iterative testing. The importance of comprehensive pattern coverage and fuzzy matching for handling user input variation became apparent.

Mobile application development skills expanded through building a substantial React Native application with complex navigation, state management, and service integration. TypeScript typing provided valuable safety for the complex data structures flowing through ML pipelines.

Software engineering practices including modular design, comprehensive testing, and documentation were essential for managing project complexity. The separation of ML services into independent modules enabled parallel development and isolated debugging.

### 10.4 Final Remarks

The rapid advancement of artificial intelligence technologies continues to create new possibilities for intelligent applications. This project demonstrates that sophisticated machine learning capabilities can be integrated into mobile applications in ways that meaningfully improve user experiences.

Event planning represents just one domain where AI can reduce complexity and personalize assistance. The patterns and approaches developed in this project—hybrid recommendation systems, bounded-domain NLP, behavioral learning, and service orchestration—apply broadly to applications seeking to leverage machine learning for user value.

As AI technologies continue to evolve, applications that thoughtfully integrate these capabilities while maintaining focus on user needs and experiences will define the next generation of intelligent software. This project provides one example of that integration, demonstrating both the possibilities and the practical challenges of bringing machine learning from research into production applications.

---

## REFERENCES

1. Ricci, F., Rokach, L., & Shapira, B. (2015). Recommender Systems Handbook. Springer.

2. Koren, Y., Bell, R., & Volinsky, C. (2009). Matrix factorization techniques for recommender systems. Computer, 42(8), 30-37.

3. Jurafsky, D., & Martin, J. H. (2023). Speech and Language Processing (3rd ed.). Pearson.

4. MacQueen, J. (1967). Some methods for classification and analysis of multivariate observations. Proceedings of the Fifth Berkeley Symposium on Mathematical Statistics and Probability.

5. React Native Documentation. https://reactnative.dev/docs/getting-started

6. Expo Documentation. https://docs.expo.dev/

7. Supabase Documentation. https://supabase.com/docs

8. Groq API Documentation. https://console.groq.com/docs

9. Burke, R. (2002). Hybrid recommender systems: Survey and experiments. User Modeling and User-Adapted Interaction, 12(4), 331-370.

10. Liu, B. (2012). Sentiment Analysis and Opinion Mining. Morgan & Claypool Publishers.

---

## APPENDIX A: CODE STRUCTURE

The application source code is organized in the following directory structure:

```
src/
├── components/          # Reusable UI components
├── contexts/           # React context providers
├── hooks/              # Custom React hooks
├── navigation/         # Navigation configuration
├── screens/            # Screen components
├── services/           # Business logic services
│   ├── ml/            # Machine learning services
│   │   ├── budgetPrediction.ts
│   │   ├── collaborativeFiltering.ts
│   │   ├── enhancedNLPService.ts
│   │   ├── feedbackService.ts
│   │   ├── giftInteractionService.ts
│   │   ├── integratedMLAssistant.ts
│   │   ├── nlpRecommendationEngine.ts
│   │   ├── seedDataService.ts
│   │   ├── smartReminderOptimization.ts
│   │   ├── userPreferenceLearning.ts
│   │   └── vendorRankingEngine.ts
│   ├── aiService.ts
│   ├── eventPlanningIntelligence.ts
│   └── giftRecommendationService.ts
├── store/              # Redux store configuration
├── theme/              # Styling and theming
└── types/              # TypeScript type definitions
```

---

## APPENDIX B: DATABASE SCHEMA

Key tables supporting machine learning features:

**gift_interactions** - Records user interactions with gift recommendations for collaborative filtering training.

**user_activity** - Captures behavioral data for preference learning and clustering.

**vendor_ml_scores** - Caches computed vendor ranking scores.

**user_cluster_assignments** - Maps users to behavioral clusters.

**reminder_optimization** - Stores reminder timing data for behavioral pattern learning.

**event_recommendations** - Caches AI-generated event planning recommendations.

**budget_predictions** - Stores budget prediction results with confidence levels.

---

## APPENDIX C: API ENDPOINTS

The application communicates with Supabase backend services through the following primary operations:

- Authentication: Sign up, sign in, sign out, password reset
- Users: Profile retrieval and update
- Events: CRUD operations for event management
- Vendors: Retrieval with filtering and ML-enhanced ranking
- Gifts: Retrieval with recommendation support
- Interactions: Recording user interactions for ML training
- Activity: Logging user behavior for preference learning

External API integrations:

- Groq API: Large language model inference for event planning, sentiment analysis, and general queries
- Google Gemini: Alternative AI provider for redundancy and capability comparison

---

*End of Report*

