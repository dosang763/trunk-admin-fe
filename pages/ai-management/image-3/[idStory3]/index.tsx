import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import ListChapById3 from "../../../../app/components/ListChapById3";

const GenerateImage3ById = () => {
    return (
        <Protector>
            <DefaultLayout title="Admin List" description="Admin List">
                <ListChapById3 />
            </DefaultLayout>
        </Protector>
    );
};

export default GenerateImage3ById;
