import { Schema } from 'koishi';
/**
 * 静态导出（用于配置界面）
 */
export declare const ConfigSchema: Schema<Schemastery.ObjectS<{
    debug: Schema<boolean, boolean>;
    verboseLogging: Schema<boolean, boolean>;
}> | Schemastery.ObjectS<{
    bots: Schema<(Schemastery.ObjectS<{
        platform: Schema<string, string>;
        botId: Schema<string, string>;
        delayMode: Schema<"fixed" | "sliding", "fixed" | "sliding">;
    }> | Schemastery.ObjectS<{
        welcomeMessages: Schema<Schemastery.ObjectS<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
        }>[], Schemastery.ObjectT<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
        }>[]>;
    }> | Schemastery.ObjectS<{
        leaveMessages: Schema<Schemastery.ObjectS<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
            forwardMode: Schema<"source" | "custom" | "both", "source" | "custom" | "both">;
            forwardTargets: Schema<string, string>;
        }>[], Schemastery.ObjectT<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
            forwardMode: Schema<"source" | "custom" | "both", "source" | "custom" | "both">;
            forwardTargets: Schema<string, string>;
        }>[]>;
    }>)[], ({
        platform: string;
        botId: string;
        delayMode: "fixed" | "sliding";
    } & import("cosmokit").Dict & {
        welcomeMessages: Schemastery.ObjectT<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
        }>[];
    } & {
        leaveMessages: Schemastery.ObjectT<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
            forwardMode: Schema<"source" | "custom" | "both", "source" | "custom" | "both">;
            forwardTargets: Schema<string, string>;
        }>[];
    })[]>;
}> | Schemastery.ObjectS<{
    resource: Schema<Schemastery.ObjectS<{
        allowLocalResources: Schema<boolean, boolean>;
    }>, Schemastery.ObjectT<{
        allowLocalResources: Schema<boolean, boolean>;
    }>>;
}>, {
    debug: boolean;
    verboseLogging: boolean;
} & import("cosmokit").Dict & {
    bots: ({
        platform: string;
        botId: string;
        delayMode: "fixed" | "sliding";
    } & import("cosmokit").Dict & {
        welcomeMessages: Schemastery.ObjectT<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
        }>[];
    } & {
        leaveMessages: Schemastery.ObjectT<{
            guildId: Schema<string, string>;
            message: Schema<string, string>;
            delaySeconds: Schema<number, number>;
            forwardMode: Schema<"source" | "custom" | "both", "source" | "custom" | "both">;
            forwardTargets: Schema<string, string>;
        }>[];
    })[];
} & {
    resource: Schemastery.ObjectT<{
        allowLocalResources: Schema<boolean, boolean>;
    }>;
}>;
export declare const name = "multibot-groupwelcome";
