//components/utils/bars/Search.js
import { FaSearch } from 'react-icons/fa';
import { useTranslation } from "react-i18next";
const Search = ({ search, setSearch }) => {
  const { t } = useTranslation();
  return (
    <div className="center-group">
      <div className="search-container">
        <FaSearch className="search-icon" />
        <input 
          type="text"
          placeholder={t("search.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
    </div>
  );
};

export default Search;