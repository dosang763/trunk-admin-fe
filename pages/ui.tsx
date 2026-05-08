import { NextPage } from "next";
import Head from "next/head";
import React, { useCallback, useState } from "react";
import { Button } from "../app/components/bases/Button";
import CheckBox from "../app/components/bases/CheckBox";
import { Input } from "../app/components/bases/Input";
import RadioButton from "../app/components/bases/RadioButton";
import SelectBox from "../app/components/bases/SelectBox";
import SwitchButton from "../app/components/bases/SwitchButton";
import InputError from "../app/components/commons/InputError";
import InputSuccess from "../app/components/commons/InputSuccess";
import Table, { IColumn } from "../app/components/commons/Table";
import ToastMessage from "../app/components/commons/ToastMessage";
import EarningConfiguration from "../app/components/EarningConfiguration";
import EpisodeConfiguration from "../app/components/EpisodeConfiguration";
import DeleteIcon from "../app/components/icons/DeleteIcon";
import EditIcon from "../app/components/icons/EditIcon";
import LoadingIcon from "../app/components/icons/LoadingIcon";
import SearchIcon from "../app/components/icons/SearchIcon";
import SubtractIcon from "../app/components/icons/SubtractIcon";
import WalletIcon from "../app/components/icons/WalletIcon";
import OtherStat from "../app/components/OtherStatConfiguration";
import { modalSliceActions } from "../app/features/modal/modal";
import { toastMessageActions } from "../app/features/toastMessage/toastMessageSlice";
import { IPlayer } from "../app/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../app/hooks/common";
import hidePassWordIcon from "../public/svg/hide-passwrod-icon.svg";

const UI: NextPage = () => {
  const dispatch = useAppDispatch();

  const [isPassWordTyppe, setIsPassWordType] = useState<boolean>(true);
  const [radioActiveNumber, setRadioActiveNumber] = useState<number>(1);
  const [bTestCheckBoxChecked, setTestCheckBoxChecked] = useState<boolean>(false);
  const [checked, setChecked] = useState<boolean>(false);

  const { topPlayers } = useAppSelector((state) => state.user);

  const handleOnNumberRadioButtonClicked = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const num = parseInt(e.currentTarget.getAttribute("data-number") || "", 10);
    setRadioActiveNumber(num);
  }, []);

  const handleOnTestCheckBoxClicked = useCallback(() => {
    setTestCheckBoxChecked((pre) => !pre);
  }, []);

  const handleOnOpenModalBtnClicked = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/permission-setting",
      })
    );
  }, [dispatch]);

  const handleOnOpenModalConfirm = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        title: "Delete this user",
        content: "Email address: user35@gmail.com",
      })
    );
  }, [dispatch]);

  const handleOnOpenModalCreateAdminAccount = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/create-admin-account",
      })
    );
  }, [dispatch]);

  const handleSwitch = useCallback(() => {
    setChecked((pre) => !pre);
  }, []);

  const handleOnShowPassWord = useCallback(() => {
    setIsPassWordType((state) => !state);
  }, []);
  let count = 0;

  const handleAddToastMessage = useCallback(() => {
    dispatch(
      toastMessageActions.addToastMessage({
        title: count.toString(),
        description: "update fail",
        type: "danger",
      })
    );
    count += 1;
  }, [dispatch]);

  const columns: Array<IColumn<IPlayer>> = [];
  // const columns: Array<IColumn<IPlayer>> = [
  //   {
  //     title: "Email address",
  //     dataIndex: "email",
  //   },
  //   {
  //     title: "RT spending",
  //     dataIndex: "RTSpending",
  //     render: (text) => `${text} RT`,
  //     sortable: true,
  //   },
  //   {
  //     title: "GT spending",
  //     dataIndex: "GTSpending",
  //     render: (text) => `${text} GT`,
  //     sortable: true,
  //   },
  //   {
  //     title: "",
  //     render: () => (
  //       <div className="flex items-center gap-x-8">
  //         <span className="h-4">
  //           <EditIcon className="fill-[#171717]/30" />
  //         </span>
  //         <span className="h-4">
  //           <DeleteIcon className="fill-[#171717]/30" />
  //         </span>
  //       </div>
  //     ),
  //   },
  // ];

  return (
    <div className="p-8">
      <Head>
        <title>UI</title>
      </Head>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold text-[28px] leading-[40px]">Input</h1>
        <div className="mb-4 last:mb-0">
          <Input placeholder="Small Input" className="input-md input-border " />
        </div>

        <div className="mb-4 last:mb-0">
          <Input disabled placeholder="Disable" className="input-md input-border typed-disable1 " />
        </div>

        <div className="mb-4 last:mb-0">
          <Input
            disabled
            placeholder="Typed disable"
            className="input-md input-border typed-disable2"
          />
        </div>
        <h2 className="mb-4 last:mb-0">With Icon</h2>

        <div className="mb-4 last:mb-0 flex ">
          <div className="mr-4  ">
            <InputSuccess className="input-md input-border" />
          </div>
          <div className="mr-4 ">
            <InputError className="input-md input-border" />
          </div>
          <div className="mr-4 relative">
            <Input
              type={isPassWordTyppe ? "password" : "text"}
              className="input-md input-border "
              placeholder="Wallet Address"
            />
            <div
              onClick={handleOnShowPassWord}
              className="absolute top-1/2 right-3 -translate-y-1/2 w-[18px] h-[18px] bg-center bg-no-repeat cursor-pointer"
              style={{ backgroundImage: `url(${hidePassWordIcon.src})` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Inputs Search</h1>
        <div className="mb-4 last:mb-0">
          <div className="flex flex-row">
            <div className="relative">
              <Input
                type="text"
                className="input-md search-border px-10"
                placeholder="Wallet Address"
              />
              <div className="btn input-md rounded-none border-0 flex justify-center items-center absolute left-0 top-0">
                <div className="w-icon-sm h-icon-sm grow-0 shrink-0">
                  <SearchIcon className="fill-icon-dark" />
                </div>
              </div>
              <div className="btn result-icon input-md rounded-none border-0 flex justify-center items-center absolute right-0 top-0">
                <div className="w-icon-sm h-icon-sm grow-0 shrink-0">
                  <SubtractIcon className="fill-icon-dark hidden" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mb-4 last:mb-0">
          <div className="flex flex-row">
            <div className="relative">
              <Input
                type="text"
                className="input-md search-border px-14"
                placeholder="Wallet Address"
              />
              <div className="btn input-md rounded-none border-0 flex justify-center items-center absolute left-0 top-0">
                <div className="w-icon-md h-icon-md grow-0 shrink-0">
                  <SearchIcon className="fill-icon-dark" />
                </div>
              </div>
              <div className="btn result-icon input-md rounded-none border-0 flex justify-center items-center absolute right-0 top-0">
                <div className="w-icon-md h-icon-md grow-0 shrink-0">
                  <SubtractIcon className="fill-icon-dark hidden" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mb-4 last:mb-0">
          <div className="flex flex-row">
            <div className="relative">
              <Input
                type="text"
                className="input-lg search-border px-16"
                placeholder="Wallet Address"
              />
              <div className="btn input-lg rounded-none border-0 flex justify-center items-center absolute left-0 top-0">
                <div className="w-icon-lg h-icon-lg grow-0 shrink-0">
                  <SearchIcon className="fill-icon-dark" />
                </div>
              </div>
              <div className="btn result-icon input-lg rounded-none border-0 flex justify-center items-center absolute right-0 top-0">
                <div className="w-icon-lg h-icon-lg grow-0 shrink-0">
                  <SubtractIcon className="fill-icon-dark hidden" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Switch Button</h1>
        <div className="mb-4 last:mb-0">
          <div className="flex flex-row">
            <SwitchButton
              checked={checked}
              textInactive="RT"
              textActive="GT"
              onClick={handleSwitch}
              className="w-[100px] h-[28px]"
            />
          </div>
        </div>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Buttons</h1>

        <div className="flex gap-4">
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-primary btn-sm">Small Button</Button>
          </div>
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-secondary btn-sm">Small Button</Button>
          </div>
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-mono btn-sm">Small Button</Button>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-primary btn-md">Medium Button</Button>
          </div>
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-secondary btn-md">Medium Button</Button>
          </div>
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-mono btn-md">Medium Button</Button>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-primary btn-lg">Large Button</Button>
          </div>
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-secondary btn-lg">Large Button</Button>
          </div>
          <div className="mb-4 last:mb-0">
            <Button className="btn btn-mono btn-lg">Large Button</Button>
          </div>
        </div>

        <h2 className="mb-4 last:mb-0">With Icon</h2>

        <div className="mb-4 last:mb-0 flex">
          <Button className="btn btn-primary btn-lg ">
            <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
              <WalletIcon className="fill-icon-dark" />
            </div>
            <span>Connect Wallet</span>
          </Button>
          <Button disabled className="btn btn-mono btn-lg ml-4 ">
            <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
              <WalletIcon className="fill-icon-dark" />
            </div>
            <span>Connect Wallet</span>
          </Button>
        </div>
        <div className="mb-4 last:mb-0 flex">
          <Button className="btn btn-primary btn-lg">
            <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
              <LoadingIcon className="fill-icon-dark animate-spin" />
            </div>
            <span>Connecting</span>
          </Button>
          <Button disabled className="btn btn-mono  btn-lg ml-4">
            <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
              <LoadingIcon className="fill-icon-disabled animate-spin" />
            </div>
            <span>Connecting</span>
          </Button>
        </div>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Checkboxes</h1>

        <div className="mb-4 last:mb-0 flex">
          <CheckBox checked={bTestCheckBoxChecked} onClick={handleOnTestCheckBoxClicked}>
            Test
          </CheckBox>
        </div>
        <div className="mb-4 last:mb-0 flex">
          <CheckBox checked disabled>
            Checked (disabled)
          </CheckBox>
        </div>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Radio</h1>

        <div className="mb-4 last:mb-0">
          <RadioButton
            checked={radioActiveNumber === 1}
            data-number="1"
            onClick={handleOnNumberRadioButtonClicked}
          >
            Radio button 1
          </RadioButton>
        </div>
        <div className="mb-4 last:mb-0">
          <RadioButton
            checked={radioActiveNumber === 2}
            data-number="2"
            onClick={handleOnNumberRadioButtonClicked}
          >
            Radio button 2
          </RadioButton>
        </div>
        <div className="mb-4 last:mb-0">
          <RadioButton disabled>Radio button 3</RadioButton>
        </div>
      </div>

      <div className="mb-8 last:mb-0">
        <SelectBox options={[]} disabled={true} allowBlank={true}>
          Select Box
        </SelectBox>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Selects</h1>

        <SelectBox
          options={[
            { label: "Item 1", value: "Item 1" },
            { label: "Item 1", value: "Item 2" },
            { label: "Item 1", value: "Item 3" },
            { label: "Item 1", value: "Item 4" },
          ]}
          allowBlank={true}
        >
          Select Box
        </SelectBox>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Modals</h1>
        <Button className="btn btn-primary btn-md mb-4" onClick={handleOnOpenModalBtnClicked}>
          Open a Modal Permission setting
        </Button>
        <Button className="btn btn-primary btn-md mb-4" onClick={handleOnOpenModalConfirm}>
          Open a Modal Confirm
        </Button>
        <Button className="btn btn-primary btn-md" onClick={handleOnOpenModalCreateAdminAccount}>
          Open a Modal Create Admin Account
        </Button>
        <Button className="btn btn-primary btn-md" onClick={handleAddToastMessage}>
          add toast message
        </Button>
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Table</h1>
        <Table columns={columns} data={topPlayers} displayTotal />
      </div>

      <div className="mb-8 last:mb-0">
        <h1 className="mb-4 last:mb-0 text-xl font-bold">Reward configuration</h1>
        <div className="grid grid-cols-2 gap-7">
          <EpisodeConfiguration />
          <EarningConfiguration />
        </div>
      </div>
      <ToastMessage />
      <OtherStat />
    </div>
  );
};

export default UI;
