import React, { useCallback, useEffect, useState } from "react";
import methods from "validator";
import { episodeAsyncActions, EpisodeConfiguration } from "../features/configuration/episodeSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { isEqualZero } from "../utils/validate";
import { RARITY } from "../classes/Character";

// const REGEX = /^(\d{0,4})(\.\d{0,2})?$/;
const INTEGER_REGEX = /^\d{0,4}$/;
const DECIMAL_REGEX = /^(\d{0,4})(\.\d{0,1})?$/;
const DEFAULT_EPISODE = ["2", "5", "10", "15", "20"];

const EpisodeConfiguration = () => {
  const dispatch = useAppDispatch();
  const { episode } = useAppSelector((state) => state.episode);

  const [episodesRefillTime, setEpisodesRefillTime] = useState<string | number>("");
  const [commonEpisode, setCommonEpisode] = useState<string | number>("");
  const [rateEpisode, setRateEpisode] = useState<string | number>("");
  const [epicEpisode, setEpicEpisode] = useState<string | number>("");
  const [heroicEpisode, setHeroicEpisode] = useState<string | number>("");
  const [lengendaryEpisode, setLengendaryEpisode] = useState<string | number>("");

  const handleOnChangeEpisodesRefillTime = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = deFormatCommaNumber(event.target.value);
      if (value.match(DECIMAL_REGEX)) {
        setEpisodesRefillTime(value as unknown as number);
      }
    },
    [],
  );

  const handleOnBlurEpisodesRefillTime = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      const value = methods.isEmpty(event.target.value)
        ? ""
        : parseFloat(deFormatCommaNumber(event.target.value));
      if (!value) {
        setEpisodesRefillTime(episode?.episodesRefillTime || "24");
      }
    },
    [episode?.episodesRefillTime],
  );

  const handleOnChangeCommonEpisode = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = deFormatCommaNumber(event.target.value);
    if (isEqualZero(value)) return;
    if (value.match(INTEGER_REGEX)) {
      setCommonEpisode(value);
    }
  }, []);

  const handleOnBlurCommonEpisode = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      if (methods.isEmpty(event.target.value)) {
        setCommonEpisode(episode?.episodeLimit[0]?.amount || "2");
      } else if (event.target.value === "0") {
        setCommonEpisode(episode?.episodeLimit[0]?.amount || "2");
      }
    },
    [episode?.episodeLimit],
  );

  const handleOnChangeRateEpisode = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = deFormatCommaNumber(event.target.value);
    if (isEqualZero(value)) return;
    if (value.match(INTEGER_REGEX)) {
      setRateEpisode(value);
    }
  }, []);

  const handleOnBlurRateEpisode = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      if (methods.isEmpty(event.target.value)) {
        setRateEpisode(episode?.episodeLimit[1]?.amount || "5");
      } else if (event.target.value === "0") {
        setRateEpisode(episode?.episodeLimit[1]?.amount || "5");
      }
    },
    [episode?.episodeLimit],
  );

  const handleOnChangeEpicEpisode = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = deFormatCommaNumber(event.target.value);
    if (isEqualZero(value)) return;
    if (value.match(INTEGER_REGEX)) {
      setEpicEpisode(value);
    }
  }, []);

  const handleOnBlurEpicEpisode = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      if (methods.isEmpty(event.target.value)) {
        setEpicEpisode(episode?.episodeLimit[2]?.amount || "10");
      } else if (event.target.value === "0") {
        setEpicEpisode(episode?.episodeLimit[2]?.amount || "10");
      }
    },
    [episode?.episodeLimit],
  );

  const handleSetValueEpisode = useCallback((value: string | number, type: RARITY) => {
    switch (type) {
      case RARITY.COMMON:
        setCommonEpisode(value);
        break;
      case RARITY.RARE:
        setRateEpisode(value);
        break;

      case RARITY.UNIQUE:
        setEpicEpisode(value);
        break;

      case RARITY.HEROIC:
        setHeroicEpisode(value);
        break;

      case RARITY.LEGENDARY:
        setLengendaryEpisode(value);
        break;
    }
  }, []);

  const handleOnChangeEpisode = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, type: RARITY) => {
      const value = deFormatCommaNumber(event.target.value);
      if (isEqualZero(value)) return;
      if (value.match(INTEGER_REGEX)) {
        handleSetValueEpisode(value, type);
      }
    },
    [handleSetValueEpisode],
  );

  const handleOnBlurEpisode = useCallback(
    (event: React.FocusEvent<HTMLInputElement>, type: RARITY) => {
      if (methods.isEmpty(event.target.value) || event.target.value === "0") {
        handleSetValueEpisode(episode?.episodeLimit[+type]?.amount || DEFAULT_EPISODE[+type], type);
      }
    },
    [episode?.episodeLimit, handleSetValueEpisode],
  );

  const handleOnChangeLengendaryEpisode = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = deFormatCommaNumber(event.target.value);
      if (isEqualZero(value)) return;
      if (value.match(INTEGER_REGEX)) {
        setLengendaryEpisode(value);
      }
    },
    [],
  );

  const handleOnBlurLengendaryEpisode = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      if (methods.isEmpty(event.target.value)) {
        setLengendaryEpisode(episode?.episodeLimit[4]?.amount || "20");
      } else if (event.target.value === "0") {
        setLengendaryEpisode(episode?.episodeLimit[4]?.amount || "20");
      }
    },
    [episode?.episodeLimit],
  );

  const handleOnUpdateBtnClicked = () => {
    const episodeConfiguration: EpisodeConfiguration = {
      episodesRefillTime: Number(episodesRefillTime),
      episodeLimit: [
        {
          rarity: "0",
          amount: Number(commonEpisode),
        },
        {
          rarity: "1",
          amount: Number(rateEpisode),
        },
        {
          rarity: "2",
          amount: Number(epicEpisode),
        },
        {
          rarity: "3",
          amount: Number(heroicEpisode),
        },
        {
          rarity: "4",
          amount: Number(lengendaryEpisode),
        },
      ],
    };

    dispatch(episodeAsyncActions.updateEpisode(episodeConfiguration));
  };

  useEffect(() => {
    dispatch(episodeAsyncActions.fetchEpisode());
  }, [dispatch]);

  useEffect(() => {
    if (!episode) return;

    setEpisodesRefillTime(episode.episodesRefillTime);
    setCommonEpisode(episode.episodeLimit[0].amount);
    setRateEpisode(episode.episodeLimit[1].amount);
    setEpicEpisode(episode.episodeLimit[2].amount);
    setHeroicEpisode(episode.episodeLimit[3].amount);
    setLengendaryEpisode(episode.episodeLimit[4].amount);
  }, [episode]);

  return (
    <div className="px-8 py-6 bg-[#FFFFFF] bg-opacity-[0.03] rounded-[10px] border border-[#171717]/10">
      <div>
        <div className="flex flex-row justify-between mb-1">
          <p className="text-[20px] leading-[36px] font-bold text-[#171717]/90">
            Enjoy and Earn Episodes
          </p>
          <Button
            className="btn btn-primary btn-sm text-[14px] leading-[20px] font-bold"
            onClick={handleOnUpdateBtnClicked}
          >
            Update
          </Button>
        </div>
        <label className="text-[14px] leading-[20px] text-[#171717]/50 font-normal">
          Starting episode limit: 10
        </label>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            Episodes refill interval: Every
          </label>
          <div>
            <Input
              maxLength={7}
              className="input-md input-border w-28 h-10 text-center font-semibold rounded-md"
              onChange={handleOnChangeEpisodesRefillTime}
              value={formatCommaNumber(episodesRefillTime)}
              onBlur={handleOnBlurEpisodesRefillTime}
            />
            <label className="text-[14px] leading-[20px] text-[#171717]/90 ml-2">hours</label>
          </div>
        </div>
      </div>
      <div>
        <p className="text-[16px] text-[#171717]/90 leading-[22px] font-semibold mt-6">
          Enjoy and Earn Episodes limit increase with Characters number:
        </p>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            Each Common Character adds
          </label>
          <div>
            <Input
              maxLength={7}
              className="input-md input-border w-20 h-10 text-center font-semibold rounded-md"
              onChange={handleOnChangeCommonEpisode}
              value={formatCommaNumber(commonEpisode)}
              onBlur={handleOnBlurCommonEpisode}
            />
            <label className="text-[14px] leading-[20px] text-[#171717]/90 ml-2">Episodes</label>
          </div>
        </div>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            Each Rare Character adds
          </label>
          <div>
            <Input
              maxLength={4}
              className="input-md input-border w-20 h-10 text-center font-semibold rounded-md"
              onChange={handleOnChangeRateEpisode}
              value={formatCommaNumber(rateEpisode)}
              onBlur={handleOnBlurRateEpisode}
            />
            <label className="text-[14px] leading-[20px] text-[#171717]/90 ml-2">Episodes</label>
          </div>
        </div>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            Each Unique Character adds
          </label>
          <div>
            <Input
              maxLength={4}
              className="input-md input-border w-20 h-10 text-center font-semibold rounded-md"
              onChange={handleOnChangeEpicEpisode}
              value={formatCommaNumber(epicEpisode)}
              onBlur={handleOnBlurEpicEpisode}
            />
            <label className="text-[14px] leading-[20px] text-[#171717]/90 ml-2">Episodes</label>
          </div>
        </div>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            Each Heroic Character adds
          </label>
          <div>
            <Input
              maxLength={4}
              className="input-md input-border w-20 h-10 text-center font-semibold rounded-md"
              onChange={(e) => handleOnChangeEpisode(e, RARITY.HEROIC)}
              value={formatCommaNumber(heroicEpisode)}
              onBlur={(e) => handleOnBlurEpisode(e, RARITY.HEROIC)}
            />
            <label className="text-[14px] leading-[20px] text-[#171717]/90 ml-2">Episodes</label>
          </div>
        </div>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            Each Legendary Character adds
          </label>
          <div>
            <Input
              maxLength={4}
              className="input-md input-border w-20 h-10 text-center font-semibold rounded-md"
              onChange={handleOnChangeLengendaryEpisode}
              value={formatCommaNumber(lengendaryEpisode)}
              onBlur={handleOnBlurLengendaryEpisode}
            />
            <label className="text-[14px] leading-[20px]   ml-2">Episodes</label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EpisodeConfiguration;
