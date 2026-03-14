export type SystemModuleDto = {
    moduleId: number;
    moduleCode?: string | null;
    moduleName?: string | null;
    displayOrder?: number | null;
    isActive: boolean;
    icons?: string | null;
    hasClaim: boolean;
    parentIcon?: string | null;
    moduleLabels: string;
    hasChild: boolean;
    forClient: boolean;
    forAdmin: boolean;
};

export type SaveSystemModuleDto = {
    moduleId?: number | null;
    moduleCode?: string | null;
    moduleName?: string | null;
    displayOrder?: number | null;
    isActive: boolean;
    icons?: string | null;
    hasClaim: boolean;
    parentIcon?: string | null;
    moduleLabels: string;
    hasChild: boolean;
    forClient: boolean;
    forAdmin: boolean;
};