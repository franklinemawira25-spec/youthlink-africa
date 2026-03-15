import Map "mo:core/Map";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type OpportunityCategory = {
    #scholarship;
    #fellowship;
    #job;
    #training;
  };

  module OpportunityCategory {
    public func toText(category : OpportunityCategory) : Text {
      switch (category) {
        case (#scholarship) { "scholarship" };
        case (#fellowship) { "fellowship" };
        case (#job) { "job" };
        case (#training) { "training" };
      };
    };

    public func fromText(text : Text) : ?OpportunityCategory {
      switch (text) {
        case ("scholarship") { ?#scholarship };
        case ("fellowship") { ?#fellowship };
        case ("job") { ?#job };
        case ("training") { ?#training };
        case (_) { null };
      };
    };
  };

  type Opportunity = {
    id : Nat;
    title : Text;
    description : Text;
    category : OpportunityCategory;
    deadline : Text;
    applicationLink : Text;
    postedBy : Principal;
    createdAt : Time.Time;
  };

  module Opportunity {
    public func compare(op1 : Opportunity, op2 : Opportunity) : Order.Order {
      Nat.compare(op1.id, op2.id);
    };
  };

  type HealthArticle = {
    id : Nat;
    title : Text;
    body : Text;
    topic : Text;
    postedBy : Principal;
    createdAt : Time.Time;
  };

  module HealthArticle {
    public func compare(article1 : HealthArticle, article2 : HealthArticle) : Order.Order {
      Nat.compare(article1.id, article2.id);
    };
  };

  type AnonQuestion = {
    id : Nat;
    questionText : Text;
    answer : ?Text;
    answeredBy : ?Principal;
    createdAt : Time.Time;
    isAnswered : Bool;
  };

  module AnonQuestion {
    public func compare(question1 : AnonQuestion, question2 : AnonQuestion) : Order.Order {
      Nat.compare(question1.id, question2.id);
    };
  };

  let opportunities = Map.empty<Nat, Opportunity>();
  let healthArticles = Map.empty<Nat, HealthArticle>();
  let anonQuestions = Map.empty<Nat, AnonQuestion>();

  var nextOpportunityId = 1;
  var nextHealthArticleId = 1;
  var nextQuestionId = 1;

  // Access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Peer educator tracking (custom role beyond base access control)
  let peerEducators = Map.empty<Principal, Bool>();

  // User profiles
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper function to check if caller is admin or peer educator
  func isAdminOrPeerEducator(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller) or (peerEducators.get(caller) == ?true)
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller)
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user)
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Peer Educator Management (admin only)
  public shared ({ caller }) func assignPeerEducator(user : Principal) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can assign peer educators");
    };
    peerEducators.add(user, true);
  };

  public shared ({ caller }) func revokePeerEducator(user : Principal) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can revoke peer educators");
    };
    peerEducators.remove(user);
  };

  public query ({ caller }) func isPeerEducator(user : Principal) : async Bool {
    peerEducators.get(user) == ?true
  };

  // Opportunity Functions
  public query ({ caller }) func getOpportunities() : async [Opportunity] {
    // Anyone can list opportunities (including unauthenticated)
    opportunities.values().toArray().sort()
  };

  public query ({ caller }) func getOpportunity(id : Nat) : async Opportunity {
    // Anyone can get an opportunity (including unauthenticated)
    switch (opportunities.get(id)) {
      case (null) {
        Runtime.trap("Opportunity not found");
      };
      case (?opportunity) { opportunity };
    }
  };

  public shared ({ caller }) func createOpportunity(title : Text, description : Text, category : OpportunityCategory, deadline : Text, applicationLink : Text) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can create opportunities");
    };
    let id = nextOpportunityId;
    let newOp : Opportunity = {
      id;
      title;
      description;
      category;
      deadline;
      applicationLink;
      postedBy = caller;
      createdAt = Time.now();
    };
    opportunities.add(id, newOp);
    nextOpportunityId += 1;
  };

  public shared ({ caller }) func updateOpportunity(id : Nat, title : Text, description : Text, category : OpportunityCategory, deadline : Text, applicationLink : Text) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can update opportunities");
    };
    switch (opportunities.get(id)) {
      case (null) {
        Runtime.trap("Opportunity not found");
      };
      case (?existingOp) {
        let updatedOp : Opportunity = {
          id;
          title;
          description;
          category;
          deadline;
          applicationLink;
          postedBy = existingOp.postedBy;
          createdAt = existingOp.createdAt;
        };
        opportunities.add(id, updatedOp);
      };
    };
  };

  public shared ({ caller }) func deleteOpportunity(id : Nat) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can delete opportunities");
    };
    opportunities.remove(id);
  };

  // Health Article Functions
  public query ({ caller }) func getHealthArticles() : async [HealthArticle] {
    // Anyone can list health articles (including unauthenticated)
    healthArticles.values().toArray().sort()
  };

  public query ({ caller }) func getHealthArticle(id : Nat) : async HealthArticle {
    // Anyone can get a health article (including unauthenticated)
    switch (healthArticles.get(id)) {
      case (null) {
        Runtime.trap("Article not found");
      };
      case (?article) { article };
    }
  };

  public shared ({ caller }) func createHealthArticle(title : Text, body : Text, topic : Text) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can create health articles");
    };
    let id = nextHealthArticleId;
    let newArticle : HealthArticle = {
      id;
      title;
      body;
      topic;
      postedBy = caller;
      createdAt = Time.now();
    };
    healthArticles.add(id, newArticle);
    nextHealthArticleId += 1;
  };

  public shared ({ caller }) func updateHealthArticle(id : Nat, title : Text, body : Text, topic : Text) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can update health articles");
    };
    switch (healthArticles.get(id)) {
      case (null) {
        Runtime.trap("Article not found");
      };
      case (?existingArticle) {
        let updatedArticle : HealthArticle = {
          id;
          title;
          body;
          topic;
          postedBy = existingArticle.postedBy;
          createdAt = existingArticle.createdAt;
        };
        healthArticles.add(id, updatedArticle);
      };
    };
  };

  public shared ({ caller }) func deleteHealthArticle(id : Nat) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can delete health articles");
    };
    healthArticles.remove(id);
  };

  // Anonymous Questions
  public shared ({ caller }) func submitAnonQuestion(questionText : Text) : async () {
    // Anyone can submit anonymous questions (including unauthenticated)
    let id = nextQuestionId;
    let newQuestion : AnonQuestion = {
      id;
      questionText;
      answer = null;
      answeredBy = null;
      createdAt = Time.now();
      isAnswered = false;
    };
    anonQuestions.add(id, newQuestion);
    nextQuestionId += 1;
  };

  public shared ({ caller }) func answerAnonQuestion(id : Nat, answer : Text) : async () {
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can answer questions");
    };
    switch (anonQuestions.get(id)) {
      case (null) {
        Runtime.trap("Question not found");
      };
      case (?existingQuestion) {
        let updatedQuestion : AnonQuestion = {
          id = existingQuestion.id;
          questionText = existingQuestion.questionText;
          answer = ?answer;
          answeredBy = ?caller;
          createdAt = existingQuestion.createdAt;
          isAnswered = true;
        };
        anonQuestions.add(id, updatedQuestion);
      };
    };
  };

  public query ({ caller }) func getAnsweredQuestions() : async [AnonQuestion] {
    // Anyone can list answered questions (including unauthenticated)
    anonQuestions.values().toArray().filter(func(q) { q.isAnswered })
  };

  public query ({ caller }) func getAllQuestions() : async [AnonQuestion] {
    // Only admins and peer educators can see all questions (including unanswered)
    if (not isAdminOrPeerEducator(caller)) {
      Runtime.trap("Unauthorized: Only admins or peer educators can view all questions");
    };
    anonQuestions.values().toArray()
  };

  // Init with sample data
  public func initialize() : async () {
    if (nextOpportunityId > 1 or nextHealthArticleId > 1 or nextQuestionId > 1) {
      Runtime.trap("Already initialized");
    };

    // Sample Opportunities
    let sampleOpportunities : [Opportunity] = [
      {
        id = 1;
        title = "Africa Rising Scholarship";
        description = "A scholarship for African students to study abroad.";
        category = #scholarship;
        deadline = "2024-09-30";
        applicationLink = "https://scholarship.example.com";
        postedBy = Principal.fromText("aaaaa-aa");
        createdAt = Time.now();
      },
      {
        id = 2;
        title = "Youth Leadership Fellowship";
        description = "A fellowship program for young leaders in Africa.";
        category = #fellowship;
        deadline = "2024-10-15";
        applicationLink = "https://fellowship.example.com";
        postedBy = Principal.fromText("aaaaa-aa");
        createdAt = Time.now();
      },
    ];

    for (opportunity in sampleOpportunities.values()) {
      opportunities.add(opportunity.id, opportunity);
      nextOpportunityId += 1;
    };

    // Sample Health Articles
    let sampleArticles : [HealthArticle] = [
      {
        id = 1;
        title = "Mental Health Awareness";
        body = "It's important to prioritize mental health...";
        topic = "Mental Health";
        postedBy = Principal.fromText("aaaaa-aa");
        createdAt = Time.now();
      },
      {
        id = 2;
        title = "Nutrition for Students";
        body = "Healthy eating habits can improve academic performance...";
        topic = "Nutrition";
        postedBy = Principal.fromText("aaaaa-aa");
        createdAt = Time.now();
      },
    ];

    for (article in sampleArticles.values()) {
      healthArticles.add(article.id, article);
      nextHealthArticleId += 1;
    };

    // Sample Answered Questions
    let sampleQuestions : [AnonQuestion] = [
      {
        id = 1;
        questionText = "How can I apply for scholarships?";
        answer = ?"You can find scholarship opportunities on our platform.";
        answeredBy = ?Principal.fromText("aaaaa-aa");
        createdAt = Time.now();
        isAnswered = true;
      },
    ];

    for (question in sampleQuestions.values()) {
      anonQuestions.add(question.id, question);
      nextQuestionId += 1;
    };
  };
};
