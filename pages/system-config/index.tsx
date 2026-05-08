import type { NextPage } from "next";
import { useCallback, useEffect, useState } from "react";
import ApiSetupForToomics from "../../app/components/APISetupForToomics";
import AccessOnOffSetting from "../../app/components/AccessOnOffSetting";
import MenuDisplaySetting from "../../app/components/MenuDisplaySetting";
import BadgeConfigurationSection from "../../app/components/BadgeConfigurationSection";
import BoxConfigurationSection from "../../app/components/BoxConfigurationSection";
import CharacterAttributeConfigurationSection from "../../app/components/CharacterAttributeConfigurationSection";
import CharacterLevelConfigurationSection from "../../app/components/CharacterLevelConfigurationSection";
import CustomerManagingCategories from "../../app/components/CustomerManagingCategoriesSection";
import EarningConfiguration from "../../app/components/EarningConfiguration";
import EpisodeConfiguration from "../../app/components/EpisodeConfiguration";
import ItemConfigurationSection from "../../app/components/ItemConfigurationSection";
import LatestHistorySection from "../../app/components/LatestHistorySection";
import LinktreeManagingCategories from "../../app/components/LinktreeManaginCategoriesSection";
import MarketplaceFeeSection from "../../app/components/MarketplaceFeeSection";
import MintingPolicyConfigurationSection from "../../app/components/MintingPolicyConfigurationSection";
import OtherStatConfiguration from "../../app/components/OtherStatConfiguration";
import RarityConfigurationSection from "../../app/components/RarityConfigurationSection";
import RegistrationRewardConfiguartionSection from "../../app/components/RegistrationRewardConfigurationSection";
import SwapRateConfigurationSection from "../../app/components/SwapRateConfigurationSection";
import WithdrawDelaySection from "../../app/components/WithdrawDelaySection";
import ConfigurationSection from "../../app/components/commons/ConfigurationSection";
import SystemHeader from "../../app/components/commons/PageHeader";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { TSystemConfigurationTab } from "../../app/features/configuration/systemConfigurationSlice";
import { useAppSelector } from "../../app/hooks/common";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import { findFirstTab } from "../../app/utils/validate";
import ReferralLinkLimit from "../../app/components/ReferralLinkLimitSection";
import RewardPayments from "../../app/components/RewardPaymentsSection";
import { DECENTRALIZE_ID } from "../../app/config/decentralize";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";
import { TMenuAllowAdminAccessData } from "@/app/features/admin/menuManagementAPI";

export const tabSystemOptions = [
  {
    label: "Character Properties",
    value: "tab/character",
  },
  {
    label: "Reward Configuration",
    value: "tab/reward",
  },
  {
    label: "Swap Configuration",
    value: "tab/swap",
  },
  {
    label: "API Setup For Toomics",
    value: "tab/api-setup",
  },
  {
    label: "Menu Setting",
    value: "tab/access-setting",
  },
  {
    label: "Managing Categories",
    value: "tab/managing-categories",
  },
  {
    label: "Managing Referral Links",
    value: "tab/managing-refLinks",
  },
];

const SystemConfiguration: NextPage = () => {
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  // const { tab } = useAppSelector((state) => state.systemConfiguration);
  const [tab, setTab] = useState<TSystemConfigurationTab | null>(null);
  const [bAllowAdminAccess, setAllowAdminAccess] = useState<boolean>(true);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  const renderContent = useCallback(() => {
    switch (tab) {
      case "tab/character":
        return (
          <>
            <RegistrationRewardConfiguartionSection />
            <CharacterAttributeConfigurationSection />
            <CharacterLevelConfigurationSection />
            <MintingPolicyConfigurationSection />
            <RarityConfigurationSection />
          </>
        );
      case "tab/reward":
        return (
          <>
            <ConfigurationSection title={"Episode & Earning System"} isButtonUpdate={false}>
              <div className="grid grid-cols-[1fr_1fr] gap-7">
                <EpisodeConfiguration />
                <EarningConfiguration />
              </div>
            </ConfigurationSection>
            <OtherStatConfiguration />
            <BadgeConfigurationSection />
            <ItemConfigurationSection />
            <BoxConfigurationSection />
            <MarketplaceFeeSection />
            <WithdrawDelaySection />
          </>
        );

      case "tab/swap":
        return (
          <>
            <ConfigurationSection title={"Swap Config Rate & Config Pool"} isButtonUpdate={false}>
              <div className="grid">
                <SwapRateConfigurationSection />
                {/* <ConfigPoolConfigurationSection /> */}
                <LatestHistorySection />
              </div>
            </ConfigurationSection>
          </>
        );

      case "tab/api-setup":
        return (
          <div className="grid">
            <ApiSetupForToomics />
          </div>
        );

      case "tab/access-setting":
        return (
          <>
            <AccessOnOffSetting />
            <MenuDisplaySetting />
          </>
        );

      case "tab/managing-categories":
        return (
          <>
            <CustomerManagingCategories />
            <LinktreeManagingCategories />
          </>
        );
      case "tab/managing-refLinks":
        return (
          <>
            <ReferralLinkLimit />
            <RewardPayments />
          </>
        );

      default:
        return;
    }
  }, [tab]);

  useEffect(() => {
    let data: TMenuAllowAdminAccessData | undefined;
    if (!menuAllowAdminAccess.length) return;
    switch (tab) {
      case "tab/character":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_CHARACTER_PROPERTIES
        );
        break;
      case "tab/reward":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_REWARD_CONFIGURATION
        );
        break;
      case "tab/swap":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_SWAP_CONFIGURATION
        );
        break;
      case "tab/api-setup":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_API_SETUP_FOR_TOOMICS
        );
        break;
      case "tab/access-setting":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_ACCESS_SETTING
        );
        break;
      case "tab/managing-categories":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_MANAGING_CATEGORIES
        );
        break;
      case "tab/managing-refLinks":
        data = menuAllowAdminAccess.find(
          (item) => item.id === DECENTRALIZE_ID.SYSTEM_MANAGIN_REFERRAL_LINKS
        );
        break;
      default:
        setAllowAdminAccess(true);
        return;
    }
    if (!data) setAllowAdminAccess(false);
    else setAllowAdminAccess(true);
  }, [tab, menuAllowAdminAccess]);

  useEffect(() => {
    const firstTab = findFirstTab("system", menuAllowAdminAccess);
    if (!firstTab) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    setTab(firstTab);
  }, [menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="System Configuration" description="TOO3 Admin Home Page">
              <div className="grid grid-cols-none grid-rows-[120px_1fr] h-full pb-7">
                {tab && (
                  <SystemHeader
                    tab={tab}
                    onSetTab={(tab) => {
                      setTab(tab as TSystemConfigurationTab);
                    }}
                    tabOptions={tabSystemOptions}
                    pageTitle="System Configuration"
                  />
                )}
                <div className="px-9">
                  {bAllowAdminAccess ? renderContent() : <NotAllowAccess />}
                </div>
              </div>
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default SystemConfiguration;
