import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import cn from "classnames";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import genreApi from "../../../../features/content/genre/genreApi";
import { genreActions, getGenres } from "../../../../features/content/genre/genreSlice";
import { modalSliceActions } from "../../../../features/modal/modal";
import { toastMessageActions } from "../../../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import { Button } from "../../../bases/Button";
import { Input } from "../../../bases/Input";
import FormGrid from "../../../commons/FormGrid";
import DeleteIcon from "../../../icons/DeleteIcon";
import PlusIcon from "../../../icons/PlusIcon";
import { AxiosError } from "axios";

// a little function to help us with reordering the result
const reorder = <T,>(list: T[], startIndex: number, endIndex: number) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);

  return result;
};

const GenreManagementComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { genres } = useAppSelector((state) => state.genre);
  const [isCreatingNewGenre, setIsCreatingNewGenre] = useState(false);
  const [genreName, setGenreName] = useState("");
  const [genreError, setGenreError] = useState("");
  const [lightColor, setLightColor] = useState("#999999");
  const [darkColor, setDarkColor] = useState("#999999");
  const [lightColorError, setLightColorError] = useState("");
  const [darkColorError, setDarkColorError] = useState("");

  const handleCreateNewGenre = useCallback(() => {
    setIsCreatingNewGenre(true);
  }, []);

  const handleCancelCreateNewGenre = useCallback(() => {
    setIsCreatingNewGenre(false);
    setGenreName("");
    setGenreError("");
    setLightColor("#999999");
    setDarkColor("#999999");
    setLightColorError("");
    setDarkColorError("");
  }, []);

  const handleChangeGenreName = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setGenreError("");
    setGenreName(e.target.value);
  }, []);

  const handleChangeLightColor = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLightColorError("");
    setLightColor(e.target.value);
  }, []);

  const handleChangeDarkColor = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setDarkColorError("");
    setDarkColor(e.target.value);
  }, []);

  const handleCreateGenre = useCallback(async () => {
    const genreNewName = genreName.trim();
    let hasError = false;

    try {
      if (!genreNewName) {
        setGenreError("The field is required");
        hasError = true;
      }

      if (!lightColor || lightColor.trim() === "") {
        setLightColorError("The field is required");
        hasError = true;
      }

      if (!darkColor || darkColor.trim() === "") {
        setDarkColorError("The field is required");
        hasError = true;
      }

      if (hasError) {
        return;
      }

      const checkName = genres.find(
        (genre: any) => genre.name.toLowerCase() === genreNewName.toLowerCase()
      );

      if (checkName) {
        setGenreError(`This genre is the same as the one in line ${genres.indexOf(checkName) + 1}`);
        return;
      }
      const res = await genreApi.createGenre({
        name: genreNewName,
        lightColor,
        darkColor,
      });
      if (res.status === 201) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Create Genre Sucessfully!",
            type: "success",
          })
        );
        setIsCreatingNewGenre(false);
        setGenreName("");
        setGenreError("");
        setLightColor("#999999");
        setDarkColor("#999999");
        setLightColorError("");
        setDarkColorError("");
        dispatch(getGenres({}));
      }
    } catch {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Something went wrong",
          type: "danger",
        })
      );
    }
  }, [dispatch, genreName, lightColor, darkColor]);

  const handleUpdateGenres = useCallback(async () => {
    await dispatch(
      toastMessageActions.addToastMessage({
        title: "Update Genres Sucessfully!",
        type: "success",
      })
    );
    router.push("/contents/comics-management");
    // try {
    //   const ids = genres.map((genre) => genre.id);
    //   const res = await genreApi.updateGenres({ ids });
    //   if (res.status === 200) {
    //     dispatch(
    //       toastMessageActions.addToastMessage({
    //         title: "Update Genres Sucessfully!",
    //         type: "success",
    //       })
    //     );
    //     router.push("/contents/comics-management");
    //   }
    // } catch {
    //   dispatch(
    //     toastMessageActions.addToastMessage({
    //       title: "Something went wrong",
    //       type: "danger",
    //     })
    //   );
    // }
  }, [dispatch, genres]);

  const handleDeleteGenre = useCallback(
    async (genreId: number) => {
      try {
        const res = await genreApi.deleteGenres(genreId);
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete Genre Sucessfully!",
              type: "success",
            })
          );
          dispatch(getGenres({}));
        }
      } catch (err: any) {
        const messages = err instanceof AxiosError ? err.response?.data : undefined;
        console.log(messages);
        dispatch(
          toastMessageActions.addToastMessage({
            title: messages?.message || "Something went wrong",
            type: "danger",
          })
        );
      }
    },
    [dispatch]
  );

  const handleOpenDeleteGenreConfirmModal = useCallback(
    (genreId: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure want to delete this genre?",
          onActionHandler: () => handleDeleteGenre(genreId),
        })
      );
    },
    [dispatch, handleDeleteGenre]
  );

  const rows = [
    <FormGrid.Column
      key="Genres"
      title="Genres"
      item={
        <ul className="flex flex-col">
          {/* Header for Light/Dark columns */}
          <li className="py-0 mb-2">
            <div className="flex items-center gap-2 text-sm text-[#171717]/70">
              <div className="w-[220px] md:w-[320px]" />
              <div className="w-[100px] md:w-[140px] mr-4 md:mr-6 font-semibold text-black">
                Light
              </div>
              <div className="w-[100px] md:w-[140px] font-semibold text-black">Dark</div>
              <div className="w-[28px]" />
              <div className="w-[28px]" />
            </div>
          </li>
          <DragDropContext
            onDragEnd={function (result) {
              if (!result.destination) {
                return;
              }

              const newItems = reorder(genres, result.source.index, result.destination.index);

              dispatch(genreActions.setGenres(newItems));
            }}
          >
            <Droppable droppableId="droppable">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  style={{
                    maxWidth: "100%",
                  }}
                >
                  {genres.map((item, index) => (
                    <Draggable
                      key={item.id}
                      draggableId={String(item.id)}
                      index={index}
                      isDragDisabled={isCreatingNewGenre}
                    >
                      {(provided) => (
                        <li
                          className="py-0"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={cn(
                                isCreatingNewGenre ? "cursor-text" : "cursor-grab",
                                "w-[220px] md:w-[320px]"
                              )}
                            >
                              {index + 1}. {item.name}
                            </div>
                            {/* Light column */}
                            <div className="flex items-center w-[100px] md:w-[140px] h-[32px] border border-[#171717]/30 mr-4 md:mr-6">
                              <div className="w-[32px] md:w-[32px] h-full bg-white flex items-center justify-center">
                                <span
                                  className="inline-block w-3.5 h-3.5 rounded-full"
                                  style={{ backgroundColor: item.lightColor || "transparent" }}
                                />
                              </div>
                              <div className="flex-1 h-full flex items-center px-2">
                                <input
                                  type="text"
                                  className="w-full outline-none"
                                  value={item.lightColor || ""}
                                  readOnly
                                />
                              </div>
                            </div>
                            {/* Dark column */}
                            <div className="flex items-center w-[100px] md:w-[140px] h-[32px] border border-[#171717]/30">
                              <div className="w-[32px] md:w-[32px] h-full bg-[#171717] flex items-center justify-center">
                                <span
                                  className="inline-block w-3.5 h-3.5 rounded-full"
                                  style={{ backgroundColor: item.darkColor || "transparent" }}
                                />
                              </div>
                              <div className="flex-1 h-full flex items-center px-2">
                                <input
                                  type="text"
                                  className="w-full outline-none"
                                  value={item.darkColor || ""}
                                  readOnly
                                />
                              </div>
                            </div>
                            <div className="w-[28px]" />
                            <div className="opacity-30 w-[28px] flex justify-center">
                              <div
                                className="w-5 cursor-pointer"
                                onClick={() => handleOpenDeleteGenreConfirmModal(item.id)}
                              >
                                <DeleteIcon className="fill-[#171717] !w-auto" />
                              </div>
                            </div>
                          </div>
                        </li>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          {isCreatingNewGenre && (
            <li className="flex items-center gap-2 mt-4 ">
              <div className="w-[220px] md:w-[320px] flex">
                <Input
                  className={cn(
                    "input-border rounded-xl px-3 w-[180px] md:w-[260px]",
                    genreError && "!border-red-400"
                  )}
                  value={genreName}
                  onChange={handleChangeGenreName}
                  placeholder="Enter genre name"
                />
              </div>

              {/* Light inline - rectangle design */}
              <div
                className={cn(
                  "flex items-center w-[100px] md:w-[140px] h-[32px] border mr-4 md:mr-6",
                  lightColorError ? "border-red-400" : "border-[#171717]/30"
                )}
              >
                <div className="relative w-[32px] md:w-[32px] h-full bg-white flex items-center justify-center">
                  <span
                    className="inline-block w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: lightColor || "transparent" }}
                  />
                  <input
                    type="color"
                    value={lightColor}
                    onChange={(e) => {
                      setLightColorError("");
                      setLightColor(e.target.value);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <div className="flex-1 h-full flex items-center px-2">
                  <input
                    type="text"
                    className="w-full outline-none"
                    value={lightColor}
                    onChange={handleChangeLightColor}
                  />
                </div>
              </div>

              {/* Dark inline - rectangle design */}
              <div
                className={cn(
                  "flex items-center w-[100px] md:w-[140px] h-[32px] border",
                  darkColorError ? "border-red-400" : "border-[#171717]/30"
                )}
              >
                <div className="relative w-[32px] md:w-[32px] h-full flex items-center justify-center">
                  <span
                    className="inline-block w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: darkColor || "transparent" }}
                  />
                  <input
                    type="color"
                    value={darkColor}
                    onChange={(e) => {
                      setDarkColorError("");
                      setDarkColor(e.target.value);
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <div className="flex-1 h-full flex items-center px-2">
                  <input
                    type="text"
                    className="w-full outline-none"
                    value={darkColor}
                    onChange={handleChangeDarkColor}
                  />
                </div>
              </div>

              <div className="w-[28px] flex justify-end opacity-30">
                <div className="w-5 cursor-pointer" onClick={handleCreateGenre}>
                  <PlusIcon className="fill-[#171717] !w-auto" />
                </div>
              </div>
              <div className="w-[28px] flex justify-center opacity-30">
                <div className="w-5 cursor-pointer" onClick={handleCancelCreateNewGenre}>
                  <DeleteIcon className="fill-[#171717] !w-auto" />
                </div>
              </div>
            </li>
          )}
          <li>
            {isCreatingNewGenre && (
              <div className="flex gap-2">
                <p className="text-red-500 w-[220px] md:w-[320px] flex">{genreError}</p>
                <p className="text-red-500 w-[100px] md:w-[140px]  mr-4 md:mr-6">
                  {lightColorError}
                </p>
                <p className="text-red-500 w-[100px] md:w-[140px] ">{darkColorError}</p>
              </div>
            )}
          </li>
        </ul>
      }
    />,
  ];

  const handleNavigateToComicManagement = useCallback(() => {
    router.back();
  }, [router]);

  useEffect(() => {
    dispatch(getGenres({}));
  }, [dispatch]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Genre Managements
      </div>
      <div className="flex justify-end  mb-6">
        <Button className="btn btn-md btn-secondary" onClick={handleCreateNewGenre}>
          + Add new Genres
        </Button>
      </div>
      <FormGrid rows={rows} />

      <div className="flex justify-center gap-4 mt-8">
        <Button
          className="btn btn-md btn-primary w-[200px]"
          onClick={handleNavigateToComicManagement}
        >
          Cancel
        </Button>
        <Button className="btn btn-md btn-green-primary w-[200px]" onClick={handleUpdateGenres}>
          Confirm
        </Button>
      </div>
    </div>
  );
};

export default GenreManagementComponent;
