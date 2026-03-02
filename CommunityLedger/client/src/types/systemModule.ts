export type SystemModuleDto = {
    moduleId: number;
    moduleCode: string;     // group name
    moduleName: string;     // item name
    moduleLabels?: string | null;
    hasClaim: boolean;
};