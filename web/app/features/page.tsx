import InnerPage from '../../components/InnerPage';
import '../../components/inner-pages.css';
export default function FeaturesPage(){return <InnerPage eyebrow="Features" title="A smarter workspace for your local reputation" intro="Keep review management, customer follow-up and local marketing tasks organised in one place—with people in control of important decisions." sections={[
{title:'AI-assisted review replies',text:'Draft thoughtful, on-brand responses to customer feedback faster. Review each suggestion before publishing so replies stay accurate and personal.',items:['Suggested replies based on review sentiment','Editable tone and wording','Human approval before publishing']},
{title:'Review monitoring and team workflow',text:'Create a consistent process for checking new feedback, assigning follow-ups and tracking what needs attention.',items:['Organise positive and negative feedback','Flag issues that need a personal response','Track follow-up status']},
{title:'Google Business Profile posts',text:'Plan updates, offers and announcements with a repeatable content workflow. Publishing requires the appropriate authorised Google connection.',items:['Post planning and content drafts','Campaign and offer ideas','Review before publishing']},
{title:'Lead follow-up workspace',text:'Keep enquiries, notes, owners and next steps visible so potential customers are less likely to be forgotten.',items:['Lead status and next-action tracking','Notes for customer conversations','A clearer view of follow-up activity']},
{title:'Performance overview',text:'Bring useful activity indicators together to help your team understand what is being handled and where attention is needed.'}
]}/>}
