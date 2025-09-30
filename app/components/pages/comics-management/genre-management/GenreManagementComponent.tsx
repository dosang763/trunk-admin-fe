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

  const handleCreateNewGenre = useCallback(() => {
    setIsCreatingNewGenre(true);
  }, []);

  const handleCancelCreateNewGenre = useCallback(() => {
    setIsCreatingNewGenre(false);
    setGenreName("");
    setGenreError("");
  }, []);

  const handleChangeGenreName = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setGenreError("");
    setGenreName(e.target.value);
  }, []);

  const handleCreateGenre = useCallback(async () => {
    const genreNewName = genreName.trim();
    try {
      if (!genreNewName) {
        setGenreError("The field is required");
        return;
      }
      const checkName = genres.find(
        (genre: any) => genre.name.toLowerCase() === genreNewName.toLowerCase()
      );

      if (checkName) {
        setGenreError(`This genre is the same as the one in line ${genres.indexOf(checkName) + 1}`);
        return;
      }
      const res = await genreApi.createGenre({ name: genreNewName });
      if (res.status === 201) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Create Genre Sucessfully!",
            type: "success",
          })
        );
        setIsCreatingNewGenre(false);
        setGenreName("");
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
  }, [dispatch, genreName]);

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
        const res = await genreApi.deleteGenres(Number(genreId));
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
        dispatch(
          toastMessageActions.addToastMessage({
            title:
              err?.response?.data?.type === "webtoon-genres/can-not-delete"
                ? "There are comics using this genre"
                : "Something went wrong",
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
          onActionHandler: () => handleDeleteGenre(Number(genreId)),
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
        <ul className="flex flex-col gap-2">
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
                    maxWidth: "50%",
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
                          className="py-1"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={cn(
                                isCreatingNewGenre ? "cursor-text" : "cursor-grab",
                                "flex-1"
                              )}
                            >
                              {index + 1}. {item.name}
                            </div>
                            <div className="opacity-30">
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
            <li className="flex flex-col gap-3 border p-3 rounded-md">
              {/* Input tên genre */}
              <div className="flex items-center gap-2">
                <Input
                  className={cn(
                    "input-border rounded-xl px-3 w-full",
                    genreError && "!border-red-400"
                  )}
                  value={genreName}
                  onChange={handleChangeGenreName}
                  placeholder="Enter genre name"
                />
                <div className="flex gap-2 opacity-30">
                  <div className="w-5 cursor-pointer" onClick={handleCreateGenre}>
                    <PlusIcon className="fill-[#171717] !w-auto" />
                  </div>
                  <div className="w-5 cursor-pointer" onClick={handleCancelCreateNewGenre}>
                    <DeleteIcon className="fill-[#171717] !w-auto" />
                  </div>
                </div>
              </div>

              {/* Chọn màu Light */}
              <div className="flex items-center gap-3">
                <span className="w-20">Light:</span>
                <input
                  type="color"
                  value={lightColor}
                  onChange={(e) => setLightColor(e.target.value)}
                  className="w-10 h-10 cursor-pointer border rounded"
                />
                <input
                  type="text"
                  className="input-border rounded-xl px-3 w-[120px]"
                  value={lightColor}
                  readOnly
                />
              </div>

              {/* Chọn màu Dark */}
              <div className="flex items-center gap-3">
                <span className="w-20">Dark:</span>
                <input
                  type="color"
                  value={darkColor}
                  onChange={(e) => setDarkColor(e.target.value)}
                  className="w-10 h-10 cursor-pointer border rounded"
                />
                <input
                  type="text"
                  className="input-border rounded-xl px-3 w-[120px]"
                  value={darkColor}
                  readOnly
                />
              </div>
            </li>
          )}

          <li>
            {isCreatingNewGenre && genreError && <p className="text-red-500">{genreError}</p>}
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
