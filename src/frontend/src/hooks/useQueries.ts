import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type AnonQuestion,
  type HealthArticle,
  type Opportunity,
  OpportunityCategory,
} from "../backend.d";
import { useActor } from "./useActor";

export function useOpportunities() {
  const { actor, isFetching } = useActor();
  return useQuery<Opportunity[]>({
    queryKey: ["opportunities"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOpportunities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useHealthArticles() {
  const { actor, isFetching } = useActor();
  return useQuery<HealthArticle[]>({
    queryKey: ["healthArticles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHealthArticles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAnsweredQuestions() {
  const { actor, isFetching } = useActor();
  return useQuery<AnonQuestion[]>({
    queryKey: ["answeredQuestions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAnsweredQuestions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllQuestions() {
  const { actor, isFetching } = useActor();
  return useQuery<AnonQuestion[]>({
    queryKey: ["allQuestions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllQuestions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateOpportunity() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      category: OpportunityCategory;
      deadline: string;
      applicationLink: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.createOpportunity(
        data.title,
        data.description,
        data.category,
        data.deadline,
        data.applicationLink,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["opportunities"] }),
  });
}

export function useUpdateOpportunity() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      title: string;
      description: string;
      category: OpportunityCategory;
      deadline: string;
      applicationLink: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateOpportunity(
        data.id,
        data.title,
        data.description,
        data.category,
        data.deadline,
        data.applicationLink,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["opportunities"] }),
  });
}

export function useDeleteOpportunity() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteOpportunity(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["opportunities"] }),
  });
}

export function useCreateHealthArticle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      body: string;
      topic: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.createHealthArticle(data.title, data.body, data.topic);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["healthArticles"] }),
  });
}

export function useUpdateHealthArticle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      title: string;
      body: string;
      topic: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateHealthArticle(
        data.id,
        data.title,
        data.body,
        data.topic,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["healthArticles"] }),
  });
}

export function useDeleteHealthArticle() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteHealthArticle(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["healthArticles"] }),
  });
}

export function useSubmitQuestion() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (questionText: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.submitAnonQuestion(questionText);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["answeredQuestions"] });
      qc.invalidateQueries({ queryKey: ["allQuestions"] });
    },
  });
}

export function useAnswerQuestion() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: bigint; answer: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.answerAnonQuestion(data.id, data.answer);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["answeredQuestions"] });
      qc.invalidateQueries({ queryKey: ["allQuestions"] });
    },
  });
}

export function useInitialize() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.initialize();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["opportunities"] });
      qc.invalidateQueries({ queryKey: ["healthArticles"] });
      qc.invalidateQueries({ queryKey: ["answeredQuestions"] });
    },
  });
}

export { OpportunityCategory };
