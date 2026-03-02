export type NavItem = {
    moduleName: string;
    moduleCode: string;
    moduleLabel: string;
    icons: string;
    displayOrder: number;
    hasClaim: boolean;
    parentIcon: string;
};

export type NavGroup = {
    moduleCode: string;
    moduleLabel: string;
    displayOrder: number;
    hasDropdown: boolean;
    parentIcon: string;
    items: NavItem[];
};